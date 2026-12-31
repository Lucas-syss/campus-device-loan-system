import { randomUUID } from 'node:crypto';
import type { ReservationRepo } from '../domain/reservation';

const twoDays = 48 * 60 * 60 * 1000;

export async function reserveDevice(
    repo: ReservationRepo,
    deviceModelId: string,
    studentId: string,
    now = new Date()
) {
    const reservation = {
        id: randomUUID(),
        studentId,
        reservedAt: now.toISOString(),
        dueAt: new Date(now.getTime() + twoDays).toISOString(),
    };

    const deviceId = await repo.reserveAvailable(deviceModelId, reservation);
    if (!deviceId) return null;

    return {
        id: reservation.id,
        deviceId,
        deviceModelId,
        reservedAt: reservation.reservedAt,
        dueAt: reservation.dueAt,
    };
}
