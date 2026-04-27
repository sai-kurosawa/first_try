import { Holiday } from './holiday.entity';

export interface HolidayFilter {
  name?: string;
  q?: string;
  storeId?: string;
  storeIds?: string[];
  startDate?: Date;
  endDate?: Date;
}

export interface HolidayRepository {
  create(holiday: Holiday): Promise<void>;
  createMany(holidays: Holiday[]): Promise<void>;
  update(holiday: Holiday): Promise<void>;
  findById(id: string): Promise<Holiday | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: HolidayFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Holiday[], number]>;
  findByDateAndOrganizationIdAndStoreId(
    date: Date,
    organizationId: string,
    storeId: string,
  ): Promise<Holiday | null>;
  delete(id: string): Promise<void>;
}

export const HOLIDAY_REPOSITORY = Symbol('HOLIDAY_REPOSITORY');
