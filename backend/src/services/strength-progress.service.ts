import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';
import {
  computePersonalRecords,
  estimateOneRepMax,
  planPersonalRecordChanges,
  type ComputedRecord,
  type RecordSet,
} from './personal-records';

export { estimateOneRepMax };

/** Session recording F2: only faithful sessions back personal records (F4, FR-001). */
const FAITHFUL_RECORDING_VERSION = 2;

type Db = Prisma.TransactionClient | typeof prisma;

export interface StrengthProgressSet {
  sessionId: string;
  completedAt: Date;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  reps: number;
  weight: number;
  rir: number | null;
  rpe: number | null;
  restSeconds: number | null;
  estimatedOneRepMax: number;
  volume: number;
}

function roundMetric(value: number) {
  return Math.round(value * 100) / 100;
}

/**
 * Post-save side effect of a NEW session (never of an F3 replay): per-session muscle volume, then the personal records
 * of the session's exercises recomputed from faithful history. A legacy session never touches records (FR-005).
 */
export async function recordStrengthProgressForSession(userId: string, sessionId: string) {
  const session = await prisma.workoutSession.findFirst({
    where: { id: sessionId, userId },
    include: {
      exercises: {
        include: {
          exercise: true,
          sets: true,
        },
      },
    },
  });

  if (!session) {
    return;
  }

  const muscleVolume = new Map<string, { totalVolume: number; setCount: number }>();

  for (const sessionExercise of session.exercises) {
    for (const set of sessionExercise.sets) {
      const current = muscleVolume.get(sessionExercise.exercise.muscleGroup) ?? { totalVolume: 0, setCount: 0 };
      muscleVolume.set(sessionExercise.exercise.muscleGroup, {
        totalVolume: current.totalVolume + set.reps * set.weight,
        setCount: current.setCount + 1,
      });
    }
  }

  if (session.recordingVersion === FAITHFUL_RECORDING_VERSION) {
    await recomputePersonalRecords(
      userId,
      session.exercises.map((sessionExercise) => sessionExercise.exerciseId),
    );
  }

  for (const [muscleGroup, value] of muscleVolume) {
    await prisma.muscleVolume.upsert({
      where: {
        sessionId_muscleGroup: {
          sessionId,
          muscleGroup,
        },
      },
      update: {
        totalVolume: roundMetric(value.totalVolume),
        setCount: value.setCount,
      },
      create: {
        userId,
        sessionId,
        muscleGroup,
        totalVolume: roundMetric(value.totalVolume),
        setCount: value.setCount,
      },
    });
  }
}

/** Faithful sets of one user, optionally limited to some exercises. */
async function loadFaithfulSets(db: Db, userId: string, exerciseIds?: string[]): Promise<RecordSet[]> {
  const rows = await db.sessionSet.findMany({
    where: {
      sessionExercise: {
        ...(exerciseIds ? { exerciseId: { in: exerciseIds } } : {}),
        session: { userId, recordingVersion: FAITHFUL_RECORDING_VERSION },
      },
    },
    select: {
      reps: true,
      weight: true,
      order: true,
      sessionExercise: {
        select: {
          exerciseId: true,
          sessionId: true,
          session: { select: { completedAt: true } },
        },
      },
    },
  });

  return rows.map((row) => ({
    exerciseId: row.sessionExercise.exerciseId,
    sessionId: row.sessionExercise.sessionId,
    completedAt: row.sessionExercise.session.completedAt,
    order: row.order,
    reps: row.reps,
    weight: row.weight,
  }));
}

const recordData = (record: ComputedRecord) => ({
  maxWeight: record.maxWeight,
  bestEstimatedOneRepMax: record.bestEstimatedOneRepMax,
  reps: record.reps,
  weight: record.weight,
  achievedAt: record.achievedAt,
});

/** Interactive-transaction limits for a recompute: a long history over Neon can exceed Prisma's 5 s default. */
export const RECOMPUTE_TX_OPTIONS = { maxWait: 10_000, timeout: 30_000 } as const;

/**
 * Recomputes one user's personal records from faithful history (F4, D2 = A) inside the caller's transaction. With
 * `exerciseIds`, only those exercises are touched; without, every record of the user. Rows without a faithful set
 * behind them are removed (D1 = A). Pure function of history: running it twice changes nothing (FR-004).
 * `apply: false` only reports the plan.
 *
 * When writing, a per-user transaction-scoped advisory lock serialises concurrent recomputes of the same user (two
 * saves, or a save and a delete): the later one waits, then reads every committed set, so a stale plan can never
 * overwrite a newer one.
 */
export async function recomputePersonalRecordsInTx(
  tx: Prisma.TransactionClient,
  userId: string,
  exerciseIds?: string[],
  options: { apply?: boolean } = {},
) {
  const apply = options.apply ?? true;
  const scope = exerciseIds ? [...new Set(exerciseIds)] : undefined;

  if (apply) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('personal_records'), hashtext(${userId}))`;
  }

  const [sets, stored] = await Promise.all([
    loadFaithfulSets(tx, userId, scope),
    tx.personalRecord.findMany({
      where: { userId, ...(scope ? { exerciseId: { in: scope } } : {}) },
      select: { exerciseId: true, maxWeight: true, bestEstimatedOneRepMax: true, reps: true, weight: true, achievedAt: true },
    }),
  ]);

  const plan = planPersonalRecordChanges(stored, computePersonalRecords(sets));

  if (apply) {
    for (const record of [...plan.create, ...plan.update]) {
      await tx.personalRecord.upsert({
        where: { userId_exerciseId: { userId, exerciseId: record.exerciseId } },
        update: recordData(record),
        create: { userId, exerciseId: record.exerciseId, ...recordData(record) },
      });
    }
    if (plan.remove.length > 0) {
      await tx.personalRecord.deleteMany({ where: { userId, exerciseId: { in: plan.remove } } });
    }
  }

  return {
    created: plan.create.length,
    updated: plan.update.length,
    unchanged: plan.unchanged.length,
    removed: plan.remove.length,
  };
}

/** {@link recomputePersonalRecordsInTx} in its own transaction. */
export async function recomputePersonalRecords(
  userId: string,
  exerciseIds?: string[],
  options: { apply?: boolean } = {},
) {
  return prisma.$transaction(
    (tx) => recomputePersonalRecordsInTx(tx, userId, exerciseIds, options),
    RECOMPUTE_TX_OPTIONS,
  );
}

/**
 * One-off backfill (F4, FR-008): recomputes every user that has records or faithful sessions. Dry run unless
 * `apply: true`. `userIds` limits the run (tests, or a single account in production).
 */
export async function recomputeAllPersonalRecords(options: { apply: boolean; userIds?: string[] }) {
  const userFilter = options.userIds ? { id: { in: options.userIds } } : {};
  const users = await prisma.user.findMany({
    where: {
      ...userFilter,
      OR: [
        { personalRecords: { some: {} } },
        { sessions: { some: { recordingVersion: FAITHFUL_RECORDING_VERSION } } },
      ],
    },
    select: { id: true },
    orderBy: { id: 'asc' },
  });

  const totals = { users: users.length, created: 0, updated: 0, unchanged: 0, removed: 0 };
  for (const user of users) {
    const result = await recomputePersonalRecords(user.id, undefined, { apply: options.apply });
    totals.created += result.created;
    totals.updated += result.updated;
    totals.unchanged += result.unchanged;
    totals.removed += result.removed;
  }
  return totals;
}

export async function getStrengthProgress(userId: string) {
  const [personalRecords, muscleVolumes, recentSessions] = await Promise.all([
    prisma.personalRecord.findMany({
      where: { userId },
      include: {
        exercise: {
          select: {
            id: true,
            name: true,
            muscleGroup: true,
          },
        },
      },
      orderBy: [{ bestEstimatedOneRepMax: 'desc' }, { maxWeight: 'desc' }],
    }),
    prisma.muscleVolume.groupBy({
      by: ['muscleGroup'],
      where: { userId },
      _sum: {
        totalVolume: true,
        setCount: true,
      },
      orderBy: {
        _sum: {
          totalVolume: 'desc',
        },
      },
    }),
    prisma.workoutSession.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 10,
      include: {
        exercises: {
          include: {
            exercise: {
              select: {
                id: true,
                name: true,
                muscleGroup: true,
              },
            },
            sets: {
              orderBy: { order: 'desc' },
            },
          },
        },
      },
    }),
  ]);

  const recentSets = recentSessions.flatMap((session) =>
    session.exercises.flatMap((sessionExercise) =>
      sessionExercise.sets.map((set): StrengthProgressSet => {
        const estimatedOneRepMax = estimateOneRepMax(set.weight, set.reps);
        const volume = roundMetric(set.reps * set.weight);

        return {
          sessionId: session.id,
          completedAt: session.completedAt,
          exerciseId: sessionExercise.exercise.id,
          exerciseName: sessionExercise.exercise.name,
          muscleGroup: sessionExercise.exercise.muscleGroup,
          reps: set.reps,
          weight: set.weight,
          rir: set.rir,
          rpe: set.rpe,
          restSeconds: set.restSeconds,
          estimatedOneRepMax,
          volume,
        };
      })
    )
  );

  const totalVolume = roundMetric(recentSets.reduce((sum, set) => sum + set.volume, 0));

  return {
    totalVolume,
    personalRecords: personalRecords.map((record) => ({
      id: record.id,
      exerciseId: record.exerciseId,
      exerciseName: record.exercise.name,
      muscleGroup: record.exercise.muscleGroup,
      maxWeight: record.maxWeight,
      bestEstimatedOneRepMax: record.bestEstimatedOneRepMax,
      reps: record.reps,
      weight: record.weight,
      achievedAt: record.achievedAt,
    })),
    muscleVolume: muscleVolumes.map((entry) => ({
      muscleGroup: entry.muscleGroup,
      totalVolume: roundMetric(entry._sum.totalVolume ?? 0),
      setCount: entry._sum.setCount ?? 0,
    })),
    recentSets,
  };
}
