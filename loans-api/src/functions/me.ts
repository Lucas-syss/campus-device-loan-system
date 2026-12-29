import { app } from '@azure/functions';
import { authenticate } from '../auth/verify-access-token';

app.http('me', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'me',
    handler: async (request, context) => {
        try {
            const user = await authenticate(request.headers.get('authorization'));
            if (!user) {
                return {
                    status: 401,
                    headers: { 'WWW-Authenticate': 'Bearer' },
                    jsonBody: { error: 'A valid access token is required.' },
                };
            }

            return {
                status: 200,
                headers: { 'Cache-Control': 'no-store' },
                jsonBody: { sub: user.sub },
            };
        } catch {
            context.error('Account verification unavailable');
            return { status: 503, jsonBody: { error: 'Account verification unavailable.' } };
        }
    },
});
