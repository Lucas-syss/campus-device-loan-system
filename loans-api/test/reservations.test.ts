import { HttpRequest, InvocationContext } from '@azure/functions';
import { beforeEach, expect, it, vi } from 'vitest';
import { authenticate } from '../src/auth/verify-access-token';
import { createReservation, listBookings } from '../src/functions/reservations';

vi.mock('../src/auth/verify-access-token');
const { book, list } = vi.hoisted(() => ({ book: vi.fn(), list: vi.fn() }));
vi.mock('../src/config/app-services', () => ({
    getCatalogueRepo: () => ({ reserveAvailable: book, listBookings: list }),
}));
vi.mock('@azure/functions', async importOriginal => ({
    ...await importOriginal<typeof import('@azure/functions')>(),
    app: { http: vi.fn() },
}));

beforeEach(() => {
    list.mockReset().mockResolvedValue([]);
    book.mockReset().mockResolvedValue('device-1');
    vi.mocked(authenticate).mockResolvedValue({ sub: 'student-1', permissions: ['reserve:devices'] });
});

async function post(body: string) {
    const request = new HttpRequest({
        method: 'POST',
        url: 'http://localhost/api/reservations',
        body: { string: body },
    });
    const context = new InvocationContext();
    context.error = vi.fn();
    return createReservation(request, context);
}

it('uses the verified student and fixes the deadline at 48 hours across New Year', async () => {
    vi.useFakeTimers();
    try {
        vi.setSystemTime(new Date('2026-12-31T23:30:00Z'));
        const response = await post(JSON.stringify({
            deviceModelId: 'model-1', studentId: 'someone-else', dueAt: '2030-01-01',
        }));
        const dates = {
            reservedAt: '2026-12-31T23:30:00.000Z',
            dueAt: '2027-01-02T23:30:00.000Z',
        };
        expect(book).toHaveBeenCalledWith('model-1', {
            id: expect.any(String), studentId: 'student-1', ...dates,
        });
        expect(response).toEqual({
            status: 201,
            jsonBody: {
                id: book.mock.calls[0][1].id, deviceId: 'device-1', deviceModelId: 'model-1', ...dates,
            },
        });
    } finally {
        vi.useRealTimers();
    }
});

it('blocks anonymous and staff-only requests before accessing stock', async () => {
    vi.mocked(authenticate).mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ sub: 'staff-1', permissions: ['manage:loans'] });
    expect(await post('{}')).toMatchObject({ status: 401 });
    expect(await post('{}')).toMatchObject({ status: 403 });
    expect(book).not.toHaveBeenCalled();
});

it.each(['{', 'null', '{}', '{"deviceModelId":42}', '{"deviceModelId":" "}'])(
    'rejects invalid input %s', async body => {
        expect(await post(body)).toMatchObject({ status: 400 });
        expect(book).not.toHaveBeenCalled();
    }
);

it('distinguishes no stock from a database outage', async () => {
    book.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error('offline'));
    const body = '{"deviceModelId":"model-1"}';
    expect(await post(body)).toMatchObject({ status: 409 });
    expect(await post(body)).toMatchObject({ status: 503 });
});

function getBookings() {
    const request = new HttpRequest({
        method: 'GET',
        url: 'http://localhost/api/reservations?studentId=someone-else',
    });
    return listBookings(request, new InvocationContext());
}

it('only looks up the signed-in student and prevents caching', async () => {
    expect(await getBookings()).toEqual({
        status: 200, headers: { 'Cache-Control': 'no-store' }, jsonBody: [],
    });
    expect(list).toHaveBeenCalledWith('student-1');
});

it('blocks visitors and staff-only accounts from student bookings', async () => {
    vi.mocked(authenticate).mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ sub: 'staff-1', permissions: ['manage:loans'] });
    expect(await getBookings()).toMatchObject({ status: 401 });
    expect(await getBookings()).toMatchObject({ status: 403 });
    expect(list).not.toHaveBeenCalled();
});
