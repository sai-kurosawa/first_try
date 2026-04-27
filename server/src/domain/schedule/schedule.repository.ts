import { Schedule } from './schedule.entity';

export interface ScheduleFilter {
  courseId?: string;
  storeId?: string;
  storeIds?: string[];
  isActive?: boolean;
  q?: string;
}

export interface ScheduleRepository {
  create(schedule: Schedule): Promise<void>;
  update(schedule: Schedule): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Schedule | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: ScheduleFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Schedule[], number]>;
}

export const SCHEDULE_REPOSITORY = Symbol('SCHEDULE_REPOSITORY');
