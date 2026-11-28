# Personal records F4 — Spec v1

## Problem
Personal records (PRs) are built from every session, including legacy sessions recorded before F2
(`recordingVersion = 1`). Legacy sessions are not faithful: they could contain uncompleted sets, inflated values and
duplicates (the defects F1–F3 fixed). Toni already decided (F2 spec) that legacy sessions are **excluded from personal
records and progression**; F2 only made that possible by storing `recordingVersion`. F4 applies it to records.

Current behaviour (code as of `73e39ee`):

1. `recordStrengthProgressForSession` (`backend/src/services/strength-progress.service.ts`) updates the
   `personal_records` table **incrementally** after every saved session, whatever its `recordingVersion`. A record can
   only grow: it never goes down, so a wrong value stays for ever.
2. The incremental update mixes two sets: when only `maxWeight` improves, it overwrites `reps`, `weight` and
   `achievedAt` with the session's best-e1RM set even though `bestEstimatedOneRepMax` keeps the older value. The row
   then describes a set that is not the one behind its e1RM.
3. Deleting a session (`deleteSession`) never touches `personal_records`: a record from a deleted session stays.
4. `getProgressStats` (`sessions.service.ts`) computes a second, separate "personal records" list with raw SQL over
   **all** sessions (top 10 by max weight). Its `date` is `MAX(completedAt)` over every session of that exercise, not
   the date the max weight was lifted.
5. Readers of the table: strength progress (`getStrengthProgress`), dashboard and progress screens, and the coach
   context (`coach/context.ts`).

## Objective
A personal record exists only if it is backed by a faithful (v2) set, its values come from one real set, and it can be
recomputed at any time from history with the same result.

## Functional requirements
- **FR-001** A record is computed only from sets of sessions with `recordingVersion = 2` of that user and exercise.
- **FR-002** Per user and exercise: `bestEstimatedOneRepMax` and its `reps`, `weight`, `achievedAt` come from the
  **same** set (the best e1RM set). `maxWeight` is the heaviest v2 set. Ties on e1RM: the heavier set wins, then the
  earliest session (the record is dated when it was first reached). e1RM formula unchanged (`estimateOneRepMax`).
- **FR-003** A user/exercise with no v2 set has **no** record row (legacy records stop being shown as current, per D1).
- **FR-004** Recalculation is a pure function of history: running it twice gives the same rows (idempotent), and it
  can lower a record (e.g. after a session is deleted).
- **FR-005** After a v2 session is saved, the records of that session's exercises are recomputed. A legacy session
  never creates or changes a record. Replays (F3) do not recompute (side effects already run only for new sessions).
- **FR-006** After a session is deleted, the records of that session's exercises are recomputed (D3).
- **FR-007** The progress stats list (`getProgressStats.personalRecords`) follows the same rule (D4): v2 sets only,
  and `date` is the date of the max-weight set. Response shape unchanged.
- **FR-008** A one-off backfill recomputes every user's records from v2 history, with a dry run that reports counts
  (rows kept, changed, created, removed) without writing (D2).
- **FR-009** Screens with no records explain why (D5).

## Non-functional requirements
- **NFR-001** No schema migration: `personal_records` is derived data, fully recomputable from `session_sets`.
- **NFR-002** Tests first: the record computation is a pure function with unit tests; recompute, save, delete and
  backfill are covered by integration tests (`scripts/test-db.sh`, never production).
- **NFR-003** The production backfill runs only after the backend deploy, with an OD-03 backup first and Toni's
  explicit authorization; dry run first, counts recorded in the tasks file.
- **NFR-004** Deterministic: ordering and tie-breaks are explicit; no reliance on database row order.

## Acceptance criteria
| ID | Criterion |
|---|---|
| F4-AC01 | Pure function: given sets of several sessions, returns per exercise best e1RM set (reps, weight, date from that set) and max weight; ties resolved to the earliest session |
| F4-AC02 | Saving a v2 session creates/updates the records of its exercises from all v2 history |
| F4-AC03 | Saving a legacy session (no `recordingVersion`) creates or changes no record |
| F4-AC04 | A record row never mixes sets: when only max weight improves, reps/weight/achievedAt still describe the best e1RM set |
| F4-AC05 | Deleting the session that held a record lowers it to the next best v2 set, or removes the row if no v2 set remains |
| F4-AC06 | Recompute is idempotent: two consecutive runs leave identical rows |
| F4-AC07 | A user with only legacy sessions has no record rows after the backfill; strength progress and coach context show none |
| F4-AC08 | `getProgressStats.personalRecords` ignores legacy sessions and dates each entry with the max-weight set's session |
| F4-AC09 | Backfill dry run reports counts and writes nothing; real run matches the dry-run counts |
| F4-AC10 | Empty state on the progress screen explains that records come from sessions recorded with the new logger (D5) |
| F4-AC11 | Frontend and backend suites, typecheck, lint and build pass with no new failures; visual QA of the empty state |
| F4-AC12 | Production: backfill run after deploy with backup; counts recorded; QA account shows records only from v2 sessions |

## Out of scope
- Progression on faithful history (F5, TASK-044).
- Records for archived exercises (kept as today: a record survives exercise archival).
- Historical "record timeline" (only the current record is stored).
