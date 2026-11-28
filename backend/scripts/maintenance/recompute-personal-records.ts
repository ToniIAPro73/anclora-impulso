/**
 * Personal records F4 (FR-008): one-off backfill that recomputes every user's personal records from faithful
 * (recordingVersion = 2) history. Rows without a faithful set behind them are removed (D1 = A); the rest are
 * corrected. Idempotent: a second run reports no changes. Prints counts only (no user data).
 *
 * DRY RUN BY DEFAULT. Writing needs `--apply`. In production: run only after the backend deploy, with the OD-03
 * backup taken first and Toni's explicit authorization; record the dry-run and apply counts in
 * sdd/features/personal-records-f4/personal-records-f4-tasks-v1.md.
 *
 *   pnpm exec tsx scripts/maintenance/recompute-personal-records.ts            # dry run
 *   pnpm exec tsx scripts/maintenance/recompute-personal-records.ts --apply    # writes
 *   ... --user <id>                                                            # limit to one user (repeatable)
 */
import { prisma } from '../../src/config/database';
import { recomputeAllPersonalRecords } from '../../src/services/strength-progress.service';

/** Strict parsing: an unknown flag or a `--user` without an id aborts before any database access. */
function parseRecomputeArgs(argv: string[]) {
  let apply = false;
  const ids: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--apply') {
      apply = true;
    } else if (arg === '--user') {
      const id = argv[index + 1];
      if (!id || id.startsWith('-')) throw new Error('--user needs a user id');
      ids.push(id);
      index += 1;
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  return { apply, userIds: ids.length > 0 ? [...new Set(ids)] : undefined };
}

async function main() {
  const { apply, userIds } = parseRecomputeArgs(process.argv.slice(2));
  const totals = await recomputeAllPersonalRecords({ apply, userIds });
  console.log(JSON.stringify({ dryRun: !apply, scopedUsers: userIds?.length ?? null, ...totals }));
}

main()
  .catch((error) => {
    console.error('recompute failed:', error instanceof Error ? error.message : 'unknown');
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
