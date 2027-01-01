import { app, type HttpHandler } from '@azure/functions';
import { reserveDevice } from '../app/reserve-device';
import { accountAccess } from '../auth/access';
import { authenticate } from '../auth/verify-access-token';
import { getCatalogueRepo } from '../config/app-services';

export const createReservation: HttpHandler = async (request, context) => {
    try {
        const user = await authenticate(request.headers.get('authorization'));
        const access = accountAccess(user, 'student');
        if (access.status !== 200) return access;

        const body = await request.json().catch(() => null) as { deviceModelId?: unknown } | null;
        const model = body?.deviceModelId;
        if (typeof model !== 'string' || !model.trim()) {
            return { status: 400, jsonBody: { error: 'A device model ID is required.' } };
        }

        const reservation = await reserveDevice(getCatalogueRepo(), model.trim(), user.sub);
        if (!reservation) {
            return { status: 409, jsonBody: { error: 'No device is available for this model.' } };
        }

        return { status: 201, jsonBody: reservation };
    } catch (error) {
        context.error('Reservation failed', error.code ?? error.name);
        return { status: 503, jsonBody: { error: 'Reservations are temporarily unavailable.' } };
    }
};

app.http('createReservation', {
    methods: ['POST'],
    authLevel: 'anonymous',
    route: 'reservations',
    handler: createReservation,
});

export const listBookings: HttpHandler = async (request, context) => {
    try {
        const user = await authenticate(request.headers.get('authorization'));
        const access = accountAccess(user, 'student');
        if (access.status !== 200) return access;

        const bookings = await getCatalogueRepo().listBookings(user.sub);
        return {
            status: 200,
            headers: { 'Cache-Control': 'no-store' },
            jsonBody: bookings,
        };
    } catch (error) {
        context.error('Booking lookup failed', error.code ?? error.name);
        return { status: 503, jsonBody: { error: 'Your bookings are temporarily unavailable.' } };
    }
};

app.http('listBookings', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'reservations',
    handler: listBookings,
});
