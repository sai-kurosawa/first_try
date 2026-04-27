import { ReservationEmailHistory } from './reservation-email-history.entity';

export interface ReservationEmailHistoryRepository {
  create(history: ReservationEmailHistory): Promise<void>;
  findByReservationId(reservationId: string): Promise<ReservationEmailHistory[]>;
}

export const RESERVATION_EMAIL_HISTORY_REPOSITORY = 'RESERVATION_EMAIL_HISTORY_REPOSITORY';
