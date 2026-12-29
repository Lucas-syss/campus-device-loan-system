import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

export function createTokenVerifier(issuer: string, audience: string,
    keys: JWTVerifyGetKey = createRemoteJWKSet(new URL('.well-known/jwks.json', issuer))) {
    return async (token: string) => {
        const { payload } = await jwtVerify(token, keys, {
            issuer,
            audience,
            algorithms: ['RS256'],
            requiredClaims: ['sub', 'exp'],
        });

        if (!payload.sub) throw new Error('Missing subject');
        return payload;
    };
}

let verify: ReturnType<typeof createTokenVerifier>;

export async function authenticate(header: string | null) {
    const token = header?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return null;

    const { AUTH0_DOMAIN, AUTH0_AUDIENCE } = process.env;
    if (!AUTH0_DOMAIN || !AUTH0_AUDIENCE) {
        throw new Error('Auth0 settings missing');
    }

    verify ??= createTokenVerifier('https://' + AUTH0_DOMAIN + '/', AUTH0_AUDIENCE);
    return verify(token).catch(() => null);
}
