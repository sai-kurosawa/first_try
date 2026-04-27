import { Injectable, Logger } from '@nestjs/common';
import { HolidayRepository, HolidayFilter } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { PrismaService } from './prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class HolidayRepositoryImpl implements HolidayRepository {
  private readonly logger = new Logger(HolidayRepositoryImpl.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(holiday: Holiday): Promise<void> {
    this.logger.log(
      `Creating holiday - id: ${holiday.id}, name: ${holiday.name}, date: ${holiday.date}, storeId: ${holiday.storeId}, organizationId: ${holiday.organizationId}`,
    );

    try {
      await this.prisma.holiday.create({
        data: {
          id: holiday.id,
          name: holiday.name,
          date: holiday.date,
          organizationId: holiday.organizationId,
          storeId: holiday.storeId,
          createdAt: holiday.createdAt,
          updatedAt: holiday.updatedAt,
        },
      });
      this.logger.log(`Holiday created successfully - id: ${holiday.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create holiday - id: ${holiday.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async createMany(holidays: Holiday[]): Promise<void> {
    if (holidays.length === 0) return;

    this.logger.log(`Creating ${holidays.length} holidays in bulk`);

    try {
      await this.prisma.holiday.createMany({
        data: holidays.map((holiday) => ({
          id: holiday.id,
          name: holiday.name,
          date: holiday.date,
          organizationId: holiday.organizationId,
          storeId: holiday.storeId,
          createdAt: holiday.createdAt,
          updatedAt: holiday.updatedAt,
        })),
      });
      this.logger.log(`${holidays.length} holidays created successfully`);
    } catch (error) {
      this.logger.error(
        `Failed to create holidays in bulk`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(holiday: Holiday): Promise<void> {
    this.logger.debug(`Updating holiday - id: ${holiday.id}, name: ${holiday.name}`);

    try {
      await this.prisma.holiday.update({
        where: { id: holiday.id },
        data: {
          name: holiday.name,
          date: holiday.date,
          updatedAt: holiday.updatedAt,
        },
      });
      this.logger.debug(`Holiday updated successfully - id: ${holiday.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update holiday - id: ${holiday.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Holiday | null> {
    this.logger.debug(`Finding holiday by id: ${id}`);

    try {
      const holiday = await this.prisma.holiday.findUnique({
        where: { id },
      });

      if (!holiday) {
        this.logger.debug(`Holiday not found - id: ${id}`);
        return null;
      }

      this.logger.debug(`Holiday found - id: ${id}`);
      return this.toDomain(holiday);
    } catch (error) {
      this.logger.error(
        `Database error while finding holiday - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: HolidayFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Holiday[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.HolidayWhereInput = { organizationId };

    if (filter?.name) {
      where.name = { contains: filter.name };
    }

    if (filter?.q) {
      where.name = { contains: filter.q };
    }

    if (filter?.storeId) {
      where.storeId = filter.storeId;
    } else if (filter?.storeIds !== undefined) {
      // storeIdsが空配列の場合は、何もマッチしないようにする
      where.storeId = { in: filter.storeIds };
    }

    if (filter?.startDate || filter?.endDate) {
      where.date = {};
      if (filter.startDate) {
        where.date.gte = filter.startDate;
      }
      if (filter.endDate) {
        where.date.lte = filter.endDate;
      }
    }

    const [holidays, total] = await this.prisma.$transaction([
      this.prisma.holiday.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { date: 'asc' },
      }),
      this.prisma.holiday.count({ where }),
    ]);

    return [holidays.map((holiday) => this.toDomain(holiday)), total];
  }

  async findByDateAndOrganizationIdAndStoreId(
    date: Date,
    organizationId: string,
    storeId: string,
  ): Promise<Holiday | null> {
    // 日付のみで比較するため、時刻部分を0にする
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const holiday = await this.prisma.holiday.findFirst({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        organizationId: organizationId,
        storeId: storeId,
      },
    });

    return holiday ? this.toDomain(holiday) : null;
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting holiday - id: ${id}`);

    try {
      await this.prisma.holiday.delete({
        where: { id },
      });
      this.logger.log(`Holiday deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete holiday - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toDomain(prismaHoliday: {
    id: string;
    name: string;
    date: Date;
    organizationId: string;
    storeId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Holiday {
    return Holiday.reconstitute({
      id: prismaHoliday.id,
      name: prismaHoliday.name,
      date: prismaHoliday.date,
      organizationId: prismaHoliday.organizationId,
      storeId: prismaHoliday.storeId,
      createdAt: prismaHoliday.createdAt,
      updatedAt: prismaHoliday.updatedAt,
    });
  }
}
