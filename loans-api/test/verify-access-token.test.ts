import { generateKeyPair, SignJWT } from 'jose';
import { expect, it } from 'vitest';
import { authenticate, createTokenVerifier } from '../src/auth/verify-access-token';

const issuer = 'https://campus.example/';
const audience = 'https://loans.example';
const keys = generateKeyPair('RS256');
const verify = createTokenVerifier(issuer, audience, async () => (await keys).publicKey);

async function token(overrides = {}, keyPair = keys) {
    return new SignJWT({
        sub: 'user-1',
        iss: issuer,
        aud: audience,
        exp: Math.floor(Date.now() / 1000) + 60,
        ...overrides,
    }).setProtectedHeader({ alg: 'RS256' }).sign((await keyPair).privateKey);
}

it('accepts a signed access token for the Loans API', async () => {
    expect((await verify(await token())).sub).toBe('user-1');
});

it.each([
    ['wrong issuer', { iss: 'https://other.example/' }],
    ['wrong audience', { aud: 'other-api' }],
    ['expired token', { exp: 1 }],
    ['missing expiry', { exp: undefined }],
    ['missing subject', { sub: undefined }],
])('rejects a token with %s', async (_, claims) => {
    await expect(verify(await token(claims))).rejects.toThrow();
});

it('rejects a token signed by a different key', async () => {
    const otherToken = await token({}, generateKeyPair('RS256'));
    await expect(verify(otherToken)).rejects.toThrow();
});

it('requires a bearer token', async () => {
    expect(await authenticate(null)).toBeNull();
    expect(await authenticate('Basic abc')).toBeNull();
});
