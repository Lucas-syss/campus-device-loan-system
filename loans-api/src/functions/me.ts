import { app } from '@azure/functions';
import { accountAccess } from '../auth/access';
import { authenticate } from '../auth/verify-access-token';

app.http('me', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'me/{role?}',
    handler: async (request, context) => {
        const role = request.params.role || undefined;
        try {
            const user = await authenticate(request.headers.get('authorization'));
            if (role === 'student' || role === 'staff') return accountAccess(user, role);
            if (role) return { status: 404 };
            return accountAccess(user);
        } catch {
            context.error('Account verification unavailable');
            return { status: 503, jsonBody: { error: 'Account verification unavailable.' } };
        }
    },
});
