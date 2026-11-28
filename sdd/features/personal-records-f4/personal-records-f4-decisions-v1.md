# Personal records F4 — Decisions v1

**Approved by Toni on 2026-11-26: all recommendations (D1 = A, D2 = A, D3 = A, D4 = A, D5 = A).**

## D1 — How legacy records stop being "current"
`personal_records` has no link to the session that produced a record, so a legacy record cannot be filtered at read time.

| Option | Rule | Pros | Cons |
|---|---|---|---|
| **A** | Recompute from v2 history and delete rows without v2 support | No migration; one source of truth; table stays derived | Users with only legacy sessions lose their visible records until they train with the new logger |
| B | Add a column (`source` or `sessionId`) and hide legacy rows | Legacy values kept in the table | Migration; two kinds of row to reason about; legacy values were unreliable anyway |

**Recommendation: A.** The sessions themselves are untouched; only derived rows go, and the OD-03 backup keeps them.

## D2 — Recalculation strategy
| Option | Rule | Pros | Cons |
|---|---|---|---|
| **A** | Full recompute per (user, exercise) from v2 sets after save and delete, plus a one-off backfill for all users | Idempotent; can lower a record; fixes the mixed-set bug; same code for save, delete and backfill | One extra query per exercise of the saved session (small: a user's v2 sets of a few exercises) |
| B | Keep the incremental update for new sessions, backfill once | Less work per save | Records still only grow; delete still leaves stale records; mixed-set bug stays |

**Recommendation: A.**

## D3 — Session deletion
| Option | Rule |
|---|---|
| **A** | Recompute the deleted session's exercises after the delete |
| B | Leave records as they are (current behaviour) |

**Recommendation: A** (otherwise a deleted session's record stays for ever, contradicting FR-004).

## D4 — The second "personal records" list in `getProgressStats`
| Option | Rule | Pros | Cons |
|---|---|---|---|
| **A** | Keep the raw query, add `recordingVersion = 2` and take `date` from the max-weight set | Response shape unchanged; frontend untouched | Two queries implement the same rule (max weight) |
| B | Read from `personal_records` | Single source | Needs a max-weight date the table does not store (migration) or changes the meaning of `date` |

**Recommendation: A**, with a shared test that both lists agree on max weight for the same history.

## D5 — What a user with only legacy sessions sees
| Option | Rule |
|---|---|
| **A** | Change the empty-state text on the progress screen: "Tus récords se calculan con las sesiones registradas desde el nuevo registro de series. Completa un entrenamiento para empezar." (EN equivalent) |
| B | Keep "No hay récords registrados" |

**Recommendation: A** (otherwise records silently disappear). The dashboard card already hides when empty; its count
shows 0, which needs no text.
