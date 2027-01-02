import { HttpRequest, InvocationContext } from '@azure/functions';
import { beforeEach, expect, it, vi } from 'vitest';
import { authenticate } from '../src/auth/verify-access-token';
import { staffLoans } from '../src/functions/staff-loans';

vi.mock('../src/auth/verify-access-token');
vi.mock('@azure/functions', async importOriginal => ({
    ...await importOriginal<typeof import('@azure/functions')>(),
    app: { http: vi.fn() },
}));
const repo = vi.hoisted(() => ({ listActiveLoans: vi.fn(), updateLoan: vi.fn() }));
vi.mock('../src/config/app-services', () => ({ getCatalogueRepo: () => repo }));

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(authenticate).mockResolvedValue({ sub: 'staff-1', permissions: ['manage:loans'] });
});

function request(action?: string) {
    return staffLoans(new HttpRequest({
        method: action ? 'POST' : 'GET',
        url: 'http://localhost/api/staff/loans',
        params: action ? { bookingId: 'booking-1', action } : {},
    }), new InvocationContext());
}

it.each([undefined, 'collect', 'return'])('protects the staff operation %s', async action => {
    vi.mocked(authenticate).mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ sub: 'student', permissions: ['reserve:devices'] });
    expect(await request(action)).toMatchObject({ status: 401 });
    expect(await request(action)).toMatchObject({ status: 403 });
    expect(repo.listActiveLoans).not.toHaveBeenCalled();
    expect(repo.updateLoan).not.toHaveBeenCalled();
});

it('lists active bookings without caching them', async () => {
    repo.listActiveLoans.mockResolvedValue([{ id: 'booking-1' }]);
    expect(await request()).toEqual({
        status: 200, headers: { 'Cache-Control': 'no-store' }, jsonBody: [{ id: 'booking-1' }],
    });
});

it.each(['collect', 'return'])('reports conflicts for repeated %s requests', async action => {
    repo.updateLoan.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    expect(await request(action)).toMatchObject({ status: 204 });
    expect(repo.updateLoan).toHaveBeenCalledWith('booking-1', action);
    expect(await request(action)).toMatchObject({ status: 409 });
});

it('rejects unknown operations', async () => {
    expect(await request('delete')).toMatchObject({ status: 404 });
    expect(repo.updateLoan).not.toHaveBeenCalled();
});
