import { app, type HttpHandler } from '@azure/functions';
import { accountAccess } from '../auth/access';
import { authenticate } from '../auth/verify-access-token';
import { getCatalogueRepo } from '../config/app-services';

export const staffLoans: HttpHandler = async (request, context) => {
    try {
        const user = await authenticate(request.headers.get('authorization'));
        const access = accountAccess(user, 'staff');
        if (access.status !== 200) return access;

        if (request.method === 'GET') {
            const loans = await getCatalogueRepo().listActiveLoans();
            return { status: 200, headers: { 'Cache-Control': 'no-store' }, jsonBody: loans };
        }

        const { bookingId, action } = request.params;
        if (action !== 'collect' && action !== 'return') return { status: 404 };

        const updated = await getCatalogueRepo().updateLoan(bookingId, action);
        if (!updated) {
            return { status: 409, jsonBody: { error: 'This booking has changed. Refresh the list.' } };
        }
        return { status: 204 };
    } catch (error) {
        context.error('Staff loan request failed', error.code ?? error.name);
        return { status: 503, jsonBody: { error: 'Loans are temporarily unavailable.' } };
    }
};

app.http('listStaffLoans', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'staff/loans',
    handler: staffLoans,
});

app.http('updateStaffLoan', {
    methods: ['POST'],
    authLevel: 'anonymous',
    route: 'staff/loans/{bookingId}/{action}',
    handler: staffLoans,
});
