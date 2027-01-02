export type Reservation = {
    id: string;
    studentId: string;
    reservedAt: string;
    dueAt: string;
    collectedAt?: string;
};

export type Booking = Omit<Reservation, 'studentId'> & {
    deviceId: string;
    deviceModelId: string;
    status: 'reserved' | 'on-loan';
};

export type LoanAction = 'collect' | 'return';

export interface ReservationRepo {
    listActiveLoans(): Promise<Booking[]>;
    updateLoan(bookingId: string, action: LoanAction): Promise<boolean>;
    listBookings(studentId: string): Promise<Booking[]>;
    reserveAvailable(deviceModelId: string, reservation: Reservation): Promise<string | null>;
}
