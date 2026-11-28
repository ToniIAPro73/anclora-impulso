/**
 * Personal records F4 — pure record computation and change planning.
 * Spec: sdd/features/personal-records-f4/personal-records-f4-spec-v1.md (F4-AC01, F4-AC04, F4-AC06, F4-AC09).
 */
import {
  computePersonalRecords,
  estimateOneRepMax,
  planPersonalRecordChanges,
  type RecordSet,
} from '../../src/services/personal-records';

const day = (n: number) => new Date(Date.UTC(2026, 10, n, 10, 0, 0));

const set = (overrides: Partial<RecordSet>): RecordSet => ({
  exerciseId: 'bench',
  sessionId: 's1',
  completedAt: day(1),
  order: 0,
  reps: 5,
  weight: 50,
  ...overrides,
});

describe('computePersonalRecords (F4)', () => {
  it('F4-AC01 returns, per exercise, the best e1RM set and the heaviest weight', () => {
    const records = computePersonalRecords([
      set({ exerciseId: 'bench', reps: 10, weight: 60 }),
      set({ exerciseId: 'bench', reps: 3, weight: 65, order: 1 }),
      set({ exerciseId: 'squat', reps: 5, weight: 100 }),
    ]);

    expect(records).toHaveLength(2);
    const bench = records.find((r) => r.exerciseId === 'bench')!;
    expect(bench).toEqual({
      exerciseId: 'bench',
      maxWeight: 65,
      bestEstimatedOneRepMax: estimateOneRepMax(60, 10),
      reps: 10,
      weight: 60,
      achievedAt: day(1),
    });
    expect(records.find((r) => r.exerciseId === 'squat')!.maxWeight).toBe(100);
  });

  it('F4-AC04 never mixes sets: a heavier but weaker set raises maxWeight only', () => {
    const [record] = computePersonalRecords([
      set({ sessionId: 's1', completedAt: day(1), reps: 10, weight: 60 }),
      set({ sessionId: 's2', completedAt: day(2), reps: 1, weight: 70 }),
    ]);

    expect(estimateOneRepMax(60, 10)).toBeGreaterThan(estimateOneRepMax(70, 1));
    expect(record).toMatchObject({ maxWeight: 70, reps: 10, weight: 60, achievedAt: day(1) });
  });

  it('F4-AC01 a tie goes to the earliest session, whatever the input order', () => {
    const later = set({ sessionId: 's2', completedAt: day(5), reps: 5, weight: 50 });
    const earlier = set({ sessionId: 's1', completedAt: day(3), reps: 5, weight: 50 });

    expect(computePersonalRecords([later, earlier])[0].achievedAt).toEqual(day(3));
    expect(computePersonalRecords([earlier, later])[0].achievedAt).toEqual(day(3));
  });

  it('keeps bodyweight exercises (weight 0) as records, as before F4', () => {
    const [record] = computePersonalRecords([set({ reps: 12, weight: 0 })]);
    expect(record).toMatchObject({ maxWeight: 0, bestEstimatedOneRepMax: 0, reps: 12, weight: 0 });
  });

  it('returns nothing without sets', () => {
    expect(computePersonalRecords([])).toEqual([]);
  });
});

describe('planPersonalRecordChanges (F4)', () => {
  const computed = computePersonalRecords([
    set({ exerciseId: 'bench', reps: 5, weight: 80 }),
    set({ exerciseId: 'squat', reps: 5, weight: 100 }),
    set({ exerciseId: 'row', reps: 8, weight: 50 }),
  ]);
  const bench = computed.find((r) => r.exerciseId === 'bench')!;
  const squat = computed.find((r) => r.exerciseId === 'squat')!;

  it('F4-AC09 classifies rows as unchanged, changed, created and removed', () => {
    const plan = planPersonalRecordChanges(
      [
        { ...bench },
        { ...squat, maxWeight: 140, bestEstimatedOneRepMax: 160 },
        { exerciseId: 'legacy-only', maxWeight: 90, bestEstimatedOneRepMax: 100, reps: 3, weight: 90, achievedAt: day(1) },
      ],
      computed,
    );

    expect(plan.unchanged.map((r) => r.exerciseId)).toEqual(['bench']);
    expect(plan.update.map((r) => r.exerciseId)).toEqual(['squat']);
    expect(plan.create.map((r) => r.exerciseId)).toEqual(['row']);
    expect(plan.remove).toEqual(['legacy-only']);
  });

  it('F4-AC06 applying the plan and planning again gives no changes', () => {
    const plan = planPersonalRecordChanges(computed.map((r) => ({ ...r })), computed);
    expect(plan.create).toEqual([]);
    expect(plan.update).toEqual([]);
    expect(plan.remove).toEqual([]);
    expect(plan.unchanged).toHaveLength(3);
  });
});
