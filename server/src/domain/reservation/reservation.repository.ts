import { Reservation, ReservationStatus } from './reservation.entity';
import { CustomerStatus } from '../customer/customer.entity';

export interface ReservationFilter {
  sessionId?: string;
  customerId?: string;
  courseId?: string;
  status?: ReservationStatus;
  customerStatus?: CustomerStatus;
  storeId?: string;
  storeIds?: string[];
  q?: string;
  startTimeFrom?: Date;
  startTimeTo?: Date;
}

export interface ReservationRepository {
  create(reservation: Reservation): Promise<void>;
  update(reservation: Reservation): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Reservation | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: ReservationFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Reservation[], number]>;
  findBySessionId(sessionId: string): Promise<Reservation[]>;
  findByScheduleId(scheduleId: string): Promise<Reservation[]>;
  findByCustomerId(customerId: string): Promise<Reservation[]>;
  countBySessionId(sessionId: string): Promise<number>;
  countBySessionIds(sessionIds: string[]): Promise<Map<string, number>>;
  /** @deprecated Use create/update instead. Kept for backward compatibility with general module. */
  save(reservation: Reservation): Promise<Reservation>;
}

export const RESERVATION_REPOSITORY = Symbol('RESERVATION_REPOSITORY');
