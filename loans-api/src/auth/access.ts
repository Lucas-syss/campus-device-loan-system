import type { HttpResponseInit } from '@azure/functions';
import type { JWTPayload } from 'jose';

const permissions = {
    student: 'reserve:devices',
    staff: 'manage:loans',
};

export type Role = keyof typeof permissions;

export function accountAccess(user: JWTPayload | null, required?: Role): HttpResponseInit {
    if (!user) {
        return {
            status: 401,
            headers: { 'WWW-Authenticate': 'Bearer' },
            jsonBody: { error: 'A valid access token is required.' },
        };
    }

    const granted = Array.isArray(user.permissions) ? user.permissions : [];
    const roles = (Object.keys(permissions) as Role[]).filter(role => granted.includes(permissions[role]));

    if (required && !roles.includes(required)) {
        return { status: 403, jsonBody: { error: 'You do not have permission for this action.' } };
    }

    return {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
        jsonBody: { sub: user.sub, roles },
    };
}
