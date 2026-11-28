# Personal records F4 — Records from faithful history only

| Document | Purpose |
|---|---|
| [personal-records-f4-spec-v1.md](personal-records-f4-spec-v1.md) | Problem, requirements, acceptance criteria |
| [personal-records-f4-decisions-v1.md](personal-records-f4-decisions-v1.md) | Decisions D1–D5; all recommendations approved by Toni (2026-11-26) |
| [personal-records-f4-tasks-v1.md](personal-records-f4-tasks-v1.md) | Tasks, implementation notes and evidence |

Track R, phase F4 (TASK-043). Depends on F2 (`recordingVersion`, TASK-041) and F3 (idempotent save, TASK-042), both in
production. Status: **approved (D1–D5 = A, 2026-11-26); implemented, QA'd locally and released with `PROMOTE=FULL` (2026-11-28, Toni authorised release without local human validation); T7b production backfill applied (2026-11-28). Closed.** Tests: `backend/tests/unit/personal-records-f4.test.ts`, `backend/tests/integration/personal-records-f4.test.ts`.
