import { expect, it } from 'vitest';
import { accountAccess } from '../src/auth/access';

const student = { sub: 's1', permissions: ['reserve:devices'] };
const staff = { sub: 's2', permissions: ['manage:loans'] };

it('requires a verified account', () => {
    expect(accountAccess(null, 'student').status).toBe(401);
});

it('shows both roles when both permissions are assigned', () => {
    const user = { sub: 'both', permissions: [...student.permissions, ...staff.permissions] };
    expect(accountAccess(user).jsonBody).toEqual({ sub: 'both', roles: ['student', 'staff'] });
});

it('keeps student and staff access separate', () => {
    expect(accountAccess(student, 'student').status).toBe(200);
    expect(accountAccess(student, 'staff').status).toBe(403);
    expect(accountAccess(staff, 'staff').status).toBe(200);
    expect(accountAccess(staff, 'student').status).toBe(403);
});

it.each([undefined, 'manage:loans', ['other:loans']])('denies missing or invalid grants (%j)', permissions => {
    const user = { sub: 'visitor', roles: ['staff'], permissions };
    expect(accountAccess(user).jsonBody).toEqual({ sub: 'visitor', roles: [] });
    expect(accountAccess(user, 'staff').status).toBe(403);
    expect(accountAccess(user, 'student').status).toBe(403);
});
