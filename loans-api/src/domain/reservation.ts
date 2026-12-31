export type Reservation = {
    id: string;
    studentId: string;
    reservedAt: string;
    dueAt: string;
};

export interface ReservationRepo {
    reserveAvailable(deviceModelId: string, reservation: Reservation): Promise<string | null>;
}
