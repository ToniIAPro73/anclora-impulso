import { createHash } from 'node:crypto';

const VERIFIER = 'v'.repeat(43);
const CODE = 'c'.repeat(43);
const challenge = createHash('sha256').update(VERIFIER).digest('base64url');

const tx = {
  oAuthHandoff: {
    updateMany: jest.fn(async () => ({ count: 1 })),
    findUnique: jest.fn(async () => ({ challenge, provider: 'anclora-identity', userId: 'u1' })),
  },
  user: { findUnique: jest.fn(async () => ({ id: 'u1', email: 'someone@example.test', fullName: 'Someone', disabledAt: null })) },
  identityLink: { findFirst: jest.fn(async () => ({ issuer: 'https://id.example', subject: 'sub-not-in-pilot' })) },
};

jest.mock('../../src/config/database', () => ({ prisma: { $transaction: (fn: (t: typeof tx) => unknown) => fn(tx) } }));
jest.mock('../../src/services/session.service', () => ({ issueSession: jest.fn(async () => ({ accessToken: 'a', refreshToken: 'r' })) }));
jest.mock('../../src/services/oauth/anclora-identity.provider', () => ({
  readAncloraIdentityConfig: () => ({ issuerUrl: 'https://id.example' }),
  isPilotSubjectAuthorized: () => false,
  isPilotBootstrapEmailAuthorized: () => false,
}));

import { env } from '../../src/config/env';
import { redeemOAuthHandoff } from '../../src/services/oauth-handoff.service';

describe('redeeming an Anclora Identity handoff depends on the access mode', () => {
  const input = { code: CODE, verifier: VERIFIER, provider: 'anclora-identity' };
  afterEach(() => { env.ancloraIdentityAccessMode = 'pilot'; tx.identityLink.findFirst.mockResolvedValue({ issuer: 'https://id.example', subject: 'sub-not-in-pilot' }); });

  it('pilot: a linked identity outside the allow-list is refused', async () => {
    env.ancloraIdentityAccessMode = 'pilot';
    await expect(redeemOAuthHandoff(input)).rejects.toMatchObject({ statusCode: 401 });
  });

  it('general: an explicitly linked identity redeems even if it is not in the pilot allow-list', async () => {
    env.ancloraIdentityAccessMode = 'general';
    await expect(redeemOAuthHandoff(input)).resolves.toMatchObject({ accessToken: 'a', user: { id: 'u1' } });
  });

  it('general: without an active link nothing is issued', async () => {
    env.ancloraIdentityAccessMode = 'general';
    tx.identityLink.findFirst.mockResolvedValue(null as never);
    await expect(redeemOAuthHandoff(input)).rejects.toMatchObject({ statusCode: 401 });
  });
});
