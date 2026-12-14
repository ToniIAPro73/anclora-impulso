/**
 * Synthetic QA user for Anclora Identity regression (companion of link-identity.ts). Run by an operator only.
 *
 *   DATABASE_URL='<direct URL>' pnpm exec tsx scripts/maintenance/provision-qa-user.ts \
 *     --email qa.impulso.a@anclora.local --name "QA Impulso A" \
 *     --operator "<who is running this and why>" --target-endpoint <ep-...>
 *
 * Safety: DATABASE_URL must be set in the shell and its host must start with --target-endpoint. Only e-mails of the form
 * `qa.impulso*@anclora.local` are accepted, so the script can never touch or shadow a real person. The user has no
 * password unless `--password-env NAME` names an environment variable holding one (used for the QA user that proves the
 * explicit link flow from a local session; the value is never printed) and no personal data. Idempotent: an existing user with that exact
 * e-mail is reported, never modified. Prints the outcome only, never the URL.
 */
function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 ? process.argv[index + 1] : undefined;
}

function fail(message: string, code = 2): never {
  console.error(`REFUSED: ${message}`);
  process.exit(code);
}

async function main() {
  // Checked before Prisma is loaded: Prisma would otherwise merge backend/.env into process.env.
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) fail('DATABASE_URL must be set explicitly in the shell');

  const email = arg('email')?.trim().toLowerCase();
  const name = arg('name')?.trim();
  const operator = arg('operator');
  const passwordEnv = arg('password-env');
  const targetEndpoint = arg('target-endpoint');
  if (!email || !name || !operator || !targetEndpoint) {
    fail('usage: --email qa.impulso*@anclora.local --name "<name>" --operator "<who/why>" --target-endpoint <ep-...>');
  }
  if (!/^qa\.impulso[a-z0-9.]*@anclora\.local$/.test(email)) fail('only qa.impulso*@anclora.local e-mails are allowed');

  let host: string;
  try {
    host = new URL(databaseUrl).hostname;
  } catch {
    fail('DATABASE_URL cannot be parsed');
  }
  if (!/^ep-[a-z0-9-]+$/.test(targetEndpoint) || (!host.startsWith(`${targetEndpoint}.`) && !host.startsWith(`${targetEndpoint}-pooler.`))) {
    fail('DATABASE_URL host does not match --target-endpoint');
  }

  let passwordHash: string | undefined;
  if (passwordEnv) {
    const password = process.env[passwordEnv];
    if (!password || password.length < 12) fail(`environment variable ${passwordEnv} must hold a password of at least 12 characters`);
    passwordHash = await (await import('../../src/utils/password')).hashPassword(password);
  }

  const { prisma } = await import('../../src/config/database');
  try {
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true, disabledAt: true } });
    if (existing) {
      console.log(JSON.stringify({ targetEndpoint, outcome: 'ALREADY_EXISTS', userId: existing.id, disabled: Boolean(existing.disabledAt) }));
      return;
    }
    const created = await prisma.user.create({ data: { email, fullName: name, ...(passwordHash ? { passwordHash } : {}) }, select: { id: true } });
    console.log(JSON.stringify({ targetEndpoint, outcome: 'CREATED', userId: created.id, operator }));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('provision-qa-user failed:', error instanceof Error ? error.message.split('\n').slice(-1)[0] : error);
  process.exit(1);
});
