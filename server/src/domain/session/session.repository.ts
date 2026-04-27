import { Session } from './session.entity';

export type SessionWithDetails = {
  session: Session;
  courseName: string;
  courseId: string;
  storeName: string;
  storeId: string;
};

export interface SessionFilter {
  scheduleId?: string;
  courseId?: string;
  q?: string;
  storeId?: string;
  storeIds?: string[];
  startTimeFrom?: Date;
  startTimeTo?: Date;
}

export interface SessionRepository {
  create(session: Session): Promise<void>;
  update(session: Session): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Session | null>;
  findByIdWithDetails(id: string): Promise<SessionWithDetails | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: SessionFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Session[], number]>;
  findAllWithDetails(
    organizationId: string,
    options?: {
      scheduleId?: string;
      courseId?: string;
      storeId?: string;
      startTimeAfter?: Date;
      startTimeBefore?: Date;
    },
  ): Promise<SessionWithDetails[]>;
  findByScheduleId(scheduleId: string, organizationId: string): Promise<Session[]>;
  delete(id: string): Promise<void>;
}

export const SESSION_REPOSITORY = Symbol('SESSION_REPOSITORY');
