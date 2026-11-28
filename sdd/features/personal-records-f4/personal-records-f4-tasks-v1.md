# Personal records F4 — Tasks v1

Branch `development` (no feature branch). Decisions D1–D5 approved (all recommendations, 2026-11-26). No migration.
Released 2026-11-28: Toni authorised publication without local human validation; committed to `development` and promoted with `PROMOTE=FULL`. T7b production backfill applied on 2026-11-28 with Toni's authorization.

| Task | Criteria | Status | Evidence |
|---|---|---|---|
| T0 Reproduction tests (red) | AC01–AC09 | done | unit 6/7 red; integration 5/7 red (see "T0 notes") |
| T1 Pure `computePersonalRecords` / `planPersonalRecordChanges` in `backend/src/services/personal-records.ts` | AC01, AC04, AC06, AC09 | done | `tests/unit/personal-records-f4.test.ts` 7/7 |
| T2 `recomputePersonalRecords` (one transaction: upsert computed rows, remove rows without v2 support); called after a new v2 session (replaces the incremental update) and after delete | AC02–AC06 | done | `tests/integration/personal-records-f4.test.ts` 7/7 |
| T3 `getProgressStats.personalRecords`: v2 only, date of the max-weight set (`DISTINCT ON`) | AC08 | done | F4-AC08 |
| T4 Backfill `backend/scripts/maintenance/recompute-personal-records.ts` (dry run by default, `--apply`, `--user <id>`) | AC07, AC09 | done | F4-AC07/AC09 (through `recomputeAllPersonalRecords`) |
| T5 Empty-state text (ES/EN) on the progress screen, Records tab | AC10 | done | visual QA below |
| T6 Full suites, typecheck, lint, build, visual QA | AC11 | done | "T6 evidence" below |
| T7a Release: commit to `development`, `PROMOTE=FULL` full chain | AC12 | dispatched (2026-11-28) | promote workflow, see "Release" below |
| T7b Production backfill: OD-03 backup, dry run, apply, QA check | AC12 | done (2026-11-28) | "T7b apply" below |

## Implementation notes
- `personal_records` is now purely derived: one rule (FR-002) computes it from v2 sets for save, delete and backfill.
  The old incremental update is gone; it could only raise records and, when only the max weight improved, it
  overwrote reps/weight/date with another set (F4-AC04).
- Muscle volume (`muscle_volumes`) is still written per session, unchanged.
- `estimateOneRepMax` moved to `personal-records.ts` (pure, no Prisma) and is re-exported from
  `strength-progress.service.ts`, so existing imports keep working.
- Existing tests adapted to F4 (they relied on legacy sessions producing records): `strength-progress.test.ts` and
  the `historyFor` fixture of `history-integrity-f1.test.ts` now send `recordingVersion: 2`. Their intent is unchanged.

## Closing review hardening (2026-11-28)
- **Delete atomicity:** `deleteSession` now deletes the session and recomputes its exercises' records in **one**
  transaction (`recomputePersonalRecordsInTx`). Before, a failed recompute after the delete left a record backed by
  a deleted session (FR-006).
- **Concurrency:** writing recomputes take a per-user `pg_advisory_xact_lock`, so two concurrent saves (or a save and
  a delete) of the same user serialise and the later one reads every committed set; a stale plan can no longer
  overwrite a newer one (FR-004/NFR-004). Dry runs take no lock.
- **Transaction limits:** recompute transactions use `maxWait 10 s / timeout 30 s` (`RECOMPUTE_TX_OPTIONS`); Prisma's
  5 s default could abort a whole-user backfill over Neon.
- **Backfill script:** strict arguments; an unknown flag or `--user` without an id aborts before any database access
  (before, `--user --apply` took `--apply` as a user id and ran a dry run on a non-existent user).
- New integration tests: user isolation (delete/recompute/backfill of A leaves B's rows identical; B cannot delete A's
  session → 404), two concurrent v2 saves both counted, F3 replay after a delete does not bring the record back (FR-005).

### Closing evidence (2026-11-28, `73e39ee` + F4 changes)
| Command | Result |
|---|---|
| backend `tsc --noEmit`, `tsc` build, script typecheck | pass |
| backend unit (full) | 34/34 suites, 293/293 |
| integration (`test-db.sh test`, run `20261128T154306Z-0eb1dac0`): personal-records-f4, history-integrity-f1, strength-progress, session-save-idempotency-f3, session-recording-f2, ai06-sessions | 6/6 suites, 51/51 |
| frontend `tsc --noEmit`, `next lint` (progress-tracker) | pass |
| visual QA | frontend unchanged since T6; 2026-11-26 agent-browser evidence reused (ES only) |

### Functional QA, local runtime + QA account (2026-11-28)
Local backend (F4 code, `PRODUCTION_BACKED` → production Neon) and frontend `localhost:3008`, QA user `926a24f0-…`
(Identity session re-signed for the local secret, same `sid`). Writes limited to QA-owned rows; new exercise (Bench
Press) so existing QA records were untouched. Evidence: `anclora-verificacion/resultados/38-local-f4-records.txt`,
`qa-f4-01-empty-en.png`.
- Empty state EN (records mocked empty in the browser): "No records yet" + D5 text. PASS.
- S1 5×60 → record 60 / e1RM 70 (stats agree, dated S1). S2 5×70 → 70 / 81.67. Delete S2 → back to 60, dated S1.
  Delete S1 → no record. Other QA records unchanged throughout. PASS (AC02, AC05, AC08).
- Restored: 2 XP events and 2 feed items removed by id, gamification row reset; QA state identical to the baseline
  snapshot (`anclora-verificacion/qa-f4-estado.cjs`).
- Pre-existing, not F4: in EN, the insights panel on /progress still shows Spanish text.
- T7 note: QA still holds a legacy record (`6ab52312…`, v1 sessions only); the production backfill will remove it.

### Release (2026-11-28)
- Toni authorised publication without local human validation (`PROMOTE=FULL`); full-chain promote workflow dispatched
  for the F4 commit; resulting environments reviewed by Toni (agent does not poll, per `PRODUCTION_RUNTIME.md`).
- QA cleanup: local re-signed tokens, browser storage of the QA run and local servers removed; no production session
  revoked; Anclora Identity untouched.
- Local runtime finding (not F4): local `.env` files carry no Anclora Identity configuration and the production
  Identity client `anclora-impulso` only accepts the Render callback, so the Identity button cannot appear on
  localhost without an Identity-side change. Agent QA on localhost used the production QA session re-signed locally.

### T7b dry run (2026-11-28, production)
- Release confirmed: `development`/`staging`/`production`/`main` at `fe3beef`; promote run `46167831916` success,
  Render deploy `dep-dc5gfr60tbcc73e7ia7g` live for `fe3beef` (F4 backend in production). First dispatch
  `46167620846` stopped at the gate (`test-backend` still in progress); nothing promoted by it.
- T7b had not run before (no evidence in SDD or logs; the dry run below still finds legacy rows).
- Target: Neon `lucky-hat-25002521` / `br-gentle-bar-ag3slpph` / `ep-lingering-paper-agjnrga3` (host asserted).
- `recompute-personal-records.ts` (dry run): `{"users":92,"created":0,"updated":0,"unchanged":1,"removed":99}`.
  Total rows today: 100 → 1 after apply (QA Barbell Curls, v2).
- Read-only breakdown (`anclora-verificacion/t7-desglose-solo-lectura.cjs`, counts only): 91 rows of 91 test/QA
  accounts; 8 rows of 1 other account (achieved 2026-07-24 … 2026-09-14, legacy sessions only). Removal is the
  approved D1 = A behaviour; sessions untouched.

### T7b apply (2026-11-28, production, authorised by Toni)
- OD-03 backup: Neon branch `br-hidden-pine-agha9a48`, created by Toni (operator attestation; not checked through the
  Neon API, `NEON_API_KEY` is not available locally). Extra local export of the 100 pre-apply rows:
  `anclora-verificacion/t7-personal-records-pre-apply.json` (mode 0600).
- `--apply`: `{"users":92,"created":0,"updated":0,"unchanged":1,"removed":99}` = dry-run counts (F4-AC09).
- Re-run (dry): `{"users":1,"unchanged":1,"removed":0}` → idempotent (F4-AC06).
- QA check (read-only): `personal_records` total 1; QA user only Barbell Curls 12.5 kg / e1RM 16.67 (v2); legacy
  record `6ab52312…` gone (F4-AC07, F4-AC12). Sessions untouched.

## T0 notes
- Integration red run: AC03, AC04, AC05, AC07/AC09 and AC08 failed; AC02 already passed (saving a v2 session already
  created a record) and AC06 passed trivially against the no-op placeholder. AC03/AC07/AC08 initially failed for a
  test bug (an omitted legacy argument fell back to the default `2`); fixed before the green run, so the red result of
  those three was not re-observed against the old code.

## Test runner fixes (found while running F4, not F4 behaviour)
The isolated integration runner (`backend/scripts/test-db.sh test`) could not run on Linux and had been unable to run
any integration test locally since `0e557cb` (2026-11-13):
- `scripts/support/clone-backend.sh`: `cp -c` (macOS APFS clone) → `cp -R --reflink=auto` on Linux, `cp -cR` kept on
  macOS; and the repository-level `shared/` folder (read by the backend at load, `nutrition-protocols.json`) is now
  copied into the clone and fidelity-checked.
- `backend/scripts/test-db.sh`: `sed -i ''` (BSD only) → `sed -i.bak` + removal of the `.bak` (the backup would hold
  the unsanitised log).

## T6 evidence (2026-11-26, local, `development` `73e39ee` + F4 changes)
| Command | Result |
|---|---|
| backend `pnpm run typecheck` | pass |
| backend unit (`pnpm run test:unit`, full) | 34/34 suites, 293/293 tests |
| backend integration (full, isolated PostgreSQL) | 35/36 suites, 241/246 → only `history-integrity-f1` (records count, adapted above); rerun alone 10/10 |
| frontend `tsc --noEmit`, `next lint` | pass, no warnings |
| frontend jest (full) | 34/36 suites while the integration suite ran in parallel: `onboarding-dialog-feedback` and `session-save-idempotency-f3` timed out (5 s); both pass when rerun alone (3/3, 6/6). Not F4 code |
| frontend `next build`, backend `tsc` build | pass, pass |
| visual QA (local dev server, API pointed at a dead local address and mocked with agent-browser; user without records) | Records tab shows "Aún no hay récords" + D5 text; desktop 1280×900 dark, mobile 390×844 light; no horizontal overflow (scrollWidth 390 = clientWidth). English text not rendered in QA |
