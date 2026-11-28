/**
 * Personal records F4 — records come only from faithful (recordingVersion = 2) history and are recomputable.
 * Spec: sdd/features/personal-records-f4/personal-records-f4-spec-v1.md (F4-AC02..AC09).
 * Isolated PostgreSQL, synthetic data. Written before the fix (red on purpose).
 */
import { randomUUID } from 'crypto';
import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../../src/config/database';
import {
  recomputeAllPersonalRecords,
  recomputePersonalRecords,
} from '../../src/services/strength-progress.service';

const tag = `f4-${randomUUID().slice(0, 8)}`;
const userIds: string[] = [];
const exerciseIds: string[] = [];

interface Ctx {
  token: string;
  userId: string;
  workoutId: string;
  exerciseId: string;
}

async function newUser(label: string): Promise<Ctx> {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email: `${tag}-${label}@example.test`, password: `pw-${randomUUID()}`, fullName: 'F4 user' });
  expect(res.status).toBe(201);
  userIds.push(res.body.user.id);

  const exercise = await prisma.exercise.create({
    data: {
      name: `F4 exercise ${tag}-${label}`,
      category: 'strength',
      muscleGroup: 'chest',
      equipment: 'barbell',
      difficulty: 'beginner',
      description: 'synthetic',
      instructions: ['x'],
    },
  });
  exerciseIds.push(exercise.id);

  const workout = await prisma.workout.create({
    data: {
      userId: res.body.user.id,
      name: `F4 routine ${label}`,
      generationMode: 'manual',
      exercises: { create: [{ exerciseId: exercise.id, sets: 3, reps: 8, rest: 90, order: 0 }] },
    },
  });

  return { token: res.body.accessToken, userId: res.body.user.id, workoutId: workout.id, exerciseId: exercise.id };
}

type SetInput = { reps: number; weight: number };

async function saveSession(ctx: Ctx, sets: SetInput[], version: 2 | 'legacy' = 2) {
  const payload: Record<string, unknown> = {
    workoutId: ctx.workoutId,
    duration: 1800,
    exercises: [{ exerciseId: ctx.exerciseId, sets: sets.map((s, order) => ({ ...s, order })) }],
  };
  if (version !== 'legacy') payload.recordingVersion = version; // legacy: field omitted, as a pre-F2 client
  const res = await request(app)
    .post('/api/sessions')
    .set('Authorization', `Bearer ${ctx.token}`)
    .set('Idempotency-Key', randomUUID())
    .send(payload);
  expect(res.status).toBe(201);
  return res.body as { id: string; completedAt: string };
}

const recordRow = (ctx: Ctx) =>
  prisma.personalRecord.findUnique({ where: { userId_exerciseId: { userId: ctx.userId, exerciseId: ctx.exerciseId } } });

afterAll(async () => {
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.exercise.deleteMany({ where: { id: { in: exerciseIds } } });
  await prisma.$disconnect();
});

describe('personal records from faithful history (F4)', () => {
  it('F4-AC02 a v2 session creates the record, visible in strength progress', async () => {
    const ctx = await newUser('ac02');
    await saveSession(ctx, [
      { reps: 8, weight: 60 },
      { reps: 6, weight: 65 },
    ]);

    const res = await request(app).get('/api/progress/strength').set('Authorization', `Bearer ${ctx.token}`);
    expect(res.status).toBe(200);
    expect(res.body.personalRecords).toEqual([
      expect.objectContaining({ exerciseId: ctx.exerciseId, maxWeight: 65 }),
    ]);
  }, 20000);

  it('F4-AC03 a legacy session creates no record', async () => {
    const ctx = await newUser('ac03');
    await saveSession(ctx, [{ reps: 5, weight: 100 }], 'legacy');

    expect(await recordRow(ctx)).toBeNull();
  }, 20000);

  it('F4-AC04 a heavier but weaker set raises maxWeight without rewriting the best e1RM set', async () => {
    const ctx = await newUser('ac04');
    const first = await saveSession(ctx, [{ reps: 10, weight: 60 }]);
    await saveSession(ctx, [{ reps: 1, weight: 70 }]);

    const row = await recordRow(ctx);
    expect(row).toMatchObject({ maxWeight: 70, reps: 10, weight: 60 });
    expect(row!.achievedAt.toISOString()).toBe(new Date(first.completedAt).toISOString());
  }, 20000);

  it('F4-AC05 deleting the session that holds the record lowers it, and deleting the last removes it', async () => {
    const ctx = await newUser('ac05');
    const low = await saveSession(ctx, [{ reps: 5, weight: 50 }]);
    const high = await saveSession(ctx, [{ reps: 5, weight: 80 }]);
    expect((await recordRow(ctx))!.maxWeight).toBe(80);

    const del = (id: string) =>
      request(app).delete(`/api/sessions/${id}`).set('Authorization', `Bearer ${ctx.token}`);

    expect((await del(high.id)).status).toBeLessThan(300);
    expect(await recordRow(ctx)).toMatchObject({ maxWeight: 50, weight: 50 });

    expect((await del(low.id)).status).toBeLessThan(300);
    expect(await recordRow(ctx)).toBeNull();
  }, 20000);

  it('F4-AC06 recompute is idempotent', async () => {
    const ctx = await newUser('ac06');
    await saveSession(ctx, [{ reps: 8, weight: 40 }, { reps: 3, weight: 47.5 }]);

    await recomputePersonalRecords(ctx.userId);
    const once = await recordRow(ctx);
    await recomputePersonalRecords(ctx.userId);
    const twice = await recordRow(ctx);

    const strip = (r: typeof once) => r && { ...r, updatedAt: undefined };
    expect(strip(twice)).toEqual(strip(once));
  }, 20000);

  it('F4-AC07/AC09 backfill: dry run writes nothing; apply removes legacy-only records and fixes the rest', async () => {
    const legacy = await newUser('ac07-legacy');
    await saveSession(legacy, [{ reps: 5, weight: 120 }], 'legacy');
    // A row left by the pre-F4 incremental update from that legacy session.
    await prisma.personalRecord.create({
      data: {
        userId: legacy.userId,
        exerciseId: legacy.exerciseId,
        maxWeight: 120,
        bestEstimatedOneRepMax: 140,
        reps: 5,
        weight: 120,
        achievedAt: new Date(),
      },
    });

    const mixed = await newUser('ac07-mixed');
    await saveSession(mixed, [{ reps: 5, weight: 60 }]);
    // Pre-F4 row inflated by a legacy value.
    await prisma.personalRecord.update({
      where: { userId_exerciseId: { userId: mixed.userId, exerciseId: mixed.exerciseId } },
      data: { maxWeight: 200, bestEstimatedOneRepMax: 230 },
    });

    const scope = { userIds: [legacy.userId, mixed.userId] };
    const dry = await recomputeAllPersonalRecords({ ...scope, apply: false });
    expect(dry).toMatchObject({ users: 2, created: 0, updated: 1, removed: 1, unchanged: 0 });
    expect(await recordRow(legacy)).not.toBeNull();
    expect((await recordRow(mixed))!.maxWeight).toBe(200);

    const applied = await recomputeAllPersonalRecords({ ...scope, apply: true });
    expect(applied).toEqual(dry);
    expect(await recordRow(legacy)).toBeNull();
    expect((await recordRow(mixed))!.maxWeight).toBe(60);

    const again = await recomputeAllPersonalRecords({ ...scope, apply: false });
    expect(again).toMatchObject({ created: 0, updated: 0, removed: 0, unchanged: 1 });

    const progress = await request(app).get('/api/progress/strength').set('Authorization', `Bearer ${legacy.token}`);
    expect(progress.body.personalRecords).toEqual([]);
  }, 30000);

  it('F4-AC08 the progress stats list ignores legacy sessions and dates each entry by its max-weight set', async () => {
    const ctx = await newUser('ac08');
    await saveSession(ctx, [{ reps: 5, weight: 150 }], 'legacy');
    const heaviest = await saveSession(ctx, [{ reps: 5, weight: 70 }]);
    await saveSession(ctx, [{ reps: 5, weight: 60 }]);

    const res = await request(app).get('/api/progress/stats').set('Authorization', `Bearer ${ctx.token}`);
    expect(res.status).toBe(200);
    expect(res.body.personalRecords).toHaveLength(1);
    expect(Number(res.body.personalRecords[0].max_weight)).toBe(70);
    expect(new Date(res.body.personalRecords[0].date).toISOString()).toBe(new Date(heaviest.completedAt).toISOString());

    // Both lists agree on max weight for the same history.
    expect((await recordRow(ctx))!.maxWeight).toBe(70);
  }, 20000);

  it('F4 isolation: deleting, recomputing or backfilling one user never touches another user’s records', async () => {
    const a = await newUser('iso-a');
    const b = await newUser('iso-b');
    const aSession = await saveSession(a, [{ reps: 5, weight: 90 }]);
    await saveSession(b, [{ reps: 5, weight: 55 }]);
    const bBefore = await prisma.personalRecord.findMany({ where: { userId: b.userId }, orderBy: { exerciseId: 'asc' } });

    // A cannot delete B's session and B's delete endpoint is user-scoped.
    expect(
      (await request(app).delete(`/api/sessions/${aSession.id}`).set('Authorization', `Bearer ${b.token}`)).status,
    ).toBe(404);

    expect((await request(app).delete(`/api/sessions/${aSession.id}`).set('Authorization', `Bearer ${a.token}`)).status).toBeLessThan(300);
    await recomputePersonalRecords(a.userId);
    await recomputeAllPersonalRecords({ apply: true, userIds: [a.userId] });

    expect(await recordRow(a)).toBeNull();
    const bAfter = await prisma.personalRecord.findMany({ where: { userId: b.userId }, orderBy: { exerciseId: 'asc' } });
    expect(bAfter).toEqual(bBefore);
  }, 30000);

  it('F4 concurrency: two v2 sessions saved at once both count towards the record', async () => {
    const ctx = await newUser('concurrent');
    await Promise.all([
      saveSession(ctx, [{ reps: 5, weight: 75 }]),
      saveSession(ctx, [{ reps: 5, weight: 85 }]),
    ]);

    expect(await recordRow(ctx)).toMatchObject({ maxWeight: 85, weight: 85, reps: 5 });
  }, 30000);

  it('F4-FR005 an F3 replay does not recompute: a record removed by a delete is not brought back', async () => {
    const ctx = await newUser('replay');
    const key = randomUUID();
    const body = {
      workoutId: ctx.workoutId,
      duration: 1800,
      recordingVersion: 2,
      exercises: [{ exerciseId: ctx.exerciseId, sets: [{ reps: 5, weight: 65, order: 0 }] }],
    };
    const post = () =>
      request(app).post('/api/sessions').set('Authorization', `Bearer ${ctx.token}`).set('Idempotency-Key', key).send(body);

    const first = await post();
    expect(first.status).toBe(201);
    expect((await recordRow(ctx))!.maxWeight).toBe(65);

    expect((await request(app).delete(`/api/sessions/${first.body.id}`).set('Authorization', `Bearer ${ctx.token}`)).status).toBeLessThan(300);
    expect(await recordRow(ctx)).toBeNull();

    const replay = await post();
    expect(replay.status).toBeLessThan(300);
    expect(await recordRow(ctx)).toBeNull();
  }, 30000);
});
