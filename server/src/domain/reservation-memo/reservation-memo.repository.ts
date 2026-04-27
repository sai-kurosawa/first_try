import { ReservationMemo } from './reservation-memo.entity';

export const RESERVATION_MEMO_REPOSITORY = Symbol('RESERVATION_MEMO_REPOSITORY');

export interface ReservationMemoRepository {
  create(memo: ReservationMemo): Promise<void>;
  findById(id: string): Promise<ReservationMemo | null>;
  findByReservationId(reservationId: string): Promise<ReservationMemo[]>;
  update(memo: ReservationMemo): Promise<void>;
  delete(id: string): Promise<void>;
}
