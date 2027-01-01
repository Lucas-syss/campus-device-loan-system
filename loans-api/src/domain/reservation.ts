export type Reservation = {
    id: string;
    studentId: string;
    reservedAt: string;
    dueAt: string;
};

export type Booking = Omit<Reservation, 'studentId'> & {
    deviceId: string;
    deviceModelId: string;
    status: 'reserved' | 'on-loan';
};

export interface ReservationRepo {
    listBookings(studentId: string): Promise<Booking[]>;
    reserveAvailable(deviceModelId: string, reservation: Reservation): Promise<string | null>;
}
