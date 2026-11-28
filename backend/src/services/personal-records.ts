/**
 * Personal records F4 — pure computation of a user's records from faithful (recordingVersion = 2) sets.
 * No database access: the same function serves the post-save recompute, the post-delete recompute and the backfill.
 * Spec: sdd/features/personal-records-f4/personal-records-f4-spec-v1.md (FR-001..FR-004).
 */

export interface RecordSet {
  exerciseId: string;
  sessionId: string;
  completedAt: Date;
  order: number;
  reps: number;
  weight: number;
}

export interface ComputedRecord {
  exerciseId: string;
  maxWeight: number;
  bestEstimatedOneRepMax: number;
  reps: number;
  weight: number;
  achievedAt: Date;
}

export interface PersonalRecordPlan {
  create: ComputedRecord[];
  update: ComputedRecord[];
  unchanged: ComputedRecord[];
  /** Exercise ids whose stored record has no faithful set behind it. */
  remove: string[];
}

function roundMetric(value: number) {
  return Math.round(value * 100) / 100;
}

export function estimateOneRepMax(weight: number, reps: number) {
  if (weight <= 0 || reps <= 0) {
    return 0;
  }

  const epley = weight * (1 + reps / 30);
  const brzycki = reps >= 37 ? epley : (weight * 36) / (37 - reps);

  return roundMetric(Math.max(epley, brzycki));
}

/** Chronological order with explicit tie-breaks, so the result never depends on database row order (NFR-004). */
function chronological(a: RecordSet, b: RecordSet) {
  return (
    a.completedAt.getTime() - b.completedAt.getTime() ||
    (a.sessionId < b.sessionId ? -1 : a.sessionId > b.sessionId ? 1 : 0) ||
    a.order - b.order
  );
}

/**
 * Per exercise: the best e1RM set (its reps, weight and session date describe the record) and the heaviest weight.
 * Sets are visited oldest first and only a strictly better set replaces the current one, so a tie keeps the set that
 * reached the value first; at equal e1RM the heavier set wins.
 */
export function computePersonalRecords(sets: RecordSet[]): ComputedRecord[] {
  const byExercise = new Map<string, ComputedRecord>();

  for (const set of [...sets].sort(chronological)) {
    const e1rm = estimateOneRepMax(set.weight, set.reps);
    const current = byExercise.get(set.exerciseId);

    if (!current) {
      byExercise.set(set.exerciseId, {
        exerciseId: set.exerciseId,
        maxWeight: set.weight,
        bestEstimatedOneRepMax: e1rm,
        reps: set.reps,
        weight: set.weight,
        achievedAt: set.completedAt,
      });
      continue;
    }

    current.maxWeight = Math.max(current.maxWeight, set.weight);
    if (e1rm > current.bestEstimatedOneRepMax || (e1rm === current.bestEstimatedOneRepMax && set.weight > current.weight)) {
      current.bestEstimatedOneRepMax = e1rm;
      current.reps = set.reps;
      current.weight = set.weight;
      current.achievedAt = set.completedAt;
    }
  }

  return [...byExercise.values()].sort((a, b) => (a.exerciseId < b.exerciseId ? -1 : a.exerciseId > b.exerciseId ? 1 : 0));
}

function sameRecord(a: ComputedRecord, b: ComputedRecord) {
  return (
    a.maxWeight === b.maxWeight &&
    a.bestEstimatedOneRepMax === b.bestEstimatedOneRepMax &&
    a.reps === b.reps &&
    a.weight === b.weight &&
    a.achievedAt.getTime() === b.achievedAt.getTime()
  );
}

/** Difference between the stored rows of one user and the records computed from that user's faithful history. */
export function planPersonalRecordChanges(existing: ComputedRecord[], computed: ComputedRecord[]): PersonalRecordPlan {
  const stored = new Map(existing.map((row) => [row.exerciseId, row]));
  const plan: PersonalRecordPlan = { create: [], update: [], unchanged: [], remove: [] };

  for (const record of computed) {
    const row = stored.get(record.exerciseId);
    if (!row) plan.create.push(record);
    else if (sameRecord(row, record)) plan.unchanged.push(record);
    else plan.update.push(record);
    stored.delete(record.exerciseId);
  }
  plan.remove = [...stored.keys()].sort();

  return plan;
}
