import { Injectable, Logger } from '@nestjs/common';
import { ScheduleRepository, ScheduleFilter } from '../../domain/schedule/schedule.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { PrismaService } from './prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ScheduleRepositoryImpl implements ScheduleRepository {
  private readonly logger = new Logger(ScheduleRepositoryImpl.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(schedule: Schedule): Promise<void> {
    this.logger.log(
      `Creating schedule - id: ${schedule.id}, courseId: ${schedule.courseId}, storeId: ${schedule.storeId}, organizationId: ${schedule.organizationId}`,
    );

    try {
      await this.prisma.schedule.create({
        data: {
          id: schedule.id,
          courseId: schedule.courseId,
          storeId: schedule.storeId,
          organizationId: schedule.organizationId,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          isActive: schedule.isActive,
          recurrencePattern: schedule.recurrencePattern,
          recurrenceStartAt: schedule.recurrenceStartAt,
          recurrenceEndAt: schedule.recurrenceEndAt,
          recurrenceCount: schedule.recurrenceCount,
          exceptionDates: schedule.exceptionDates,
          createdAt: schedule.createdAt,
          updatedAt: schedule.updatedAt,
        },
      });
      this.logger.log(`Schedule created successfully - id: ${schedule.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create schedule - id: ${schedule.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(schedule: Schedule): Promise<void> {
    this.logger.debug(`Updating schedule - id: ${schedule.id}, courseId: ${schedule.courseId}`);

    try {
      await this.prisma.schedule.update({
        where: { id: schedule.id },
        data: {
          courseId: schedule.courseId,
          storeId: schedule.storeId,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          isActive: schedule.isActive,
          // 空文字列はnullに変換（繰り返しパターン「無し」の場合）
          recurrencePattern: schedule.recurrencePattern === '' ? null : schedule.recurrencePattern,
          recurrenceStartAt: schedule.recurrenceStartAt,
          recurrenceEndAt: schedule.recurrenceEndAt,
          recurrenceCount: schedule.recurrenceCount,
          exceptionDates: schedule.exceptionDates,
          updatedAt: schedule.updatedAt,
        },
      });
      this.logger.debug(`Schedule updated successfully - id: ${schedule.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update schedule - id: ${schedule.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Schedule | null> {
    this.logger.debug(`Finding schedule by id: ${id}`);

    try {
      const schedule = await this.prisma.schedule.findUnique({
        where: { id },
      });
      if (!schedule) {
        this.logger.debug(`Schedule not found - id: ${id}`);
        return null;
      }
      this.logger.debug(`Schedule found - id: ${id}`);
      return this.toDomain(schedule);
    } catch (error) {
      this.logger.error(
        `Database error while finding schedule - id: ${id}`,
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
      filter?: ScheduleFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Schedule[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.ScheduleWhereInput = { organizationId };

    if (filter?.courseId) {
      where.courseId = filter.courseId;
    }

    if (filter?.storeId) {
      where.storeId = filter.storeId;
    } else if (filter?.storeIds !== undefined) {
      // storeIdsが空配列の場合は、何もマッチしないようにする
      where.storeId = { in: filter.storeIds };
    }

    if (filter?.isActive !== undefined) {
      where.isActive = filter.isActive;
    }

    if (filter?.q) {
      where.course = {
        name: { contains: filter.q },
      };
    }

    const [schedules, total] = await this.prisma.$transaction([
      this.prisma.schedule.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { startTime: 'asc' },
      }),
      this.prisma.schedule.count({ where }),
    ]);

    return [schedules.map((schedule) => this.toDomain(schedule)), total];
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting schedule - id: ${id}`);

    try {
      await this.prisma.schedule.delete({
        where: { id },
      });
      this.logger.log(`Schedule deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete schedule - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toDomain(prismaSchedule: {
    id: string;
    courseId: string;
    storeId: string;
    organizationId: string;
    startTime: string;
    endTime: string;
    isActive: boolean;
    recurrencePattern: string | null;
    recurrenceStartAt: Date | null;
    recurrenceEndAt: Date | null;
    recurrenceCount: number | null;
    exceptionDates: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): Schedule {
    return Schedule.reconstitute({
      id: prismaSchedule.id,
      courseId: prismaSchedule.courseId,
      storeId: prismaSchedule.storeId,
      organizationId: prismaSchedule.organizationId,
      startTime: prismaSchedule.startTime,
      endTime: prismaSchedule.endTime,
      isActive: prismaSchedule.isActive,
      recurrencePattern: prismaSchedule.recurrencePattern || undefined,
      recurrenceStartAt: prismaSchedule.recurrenceStartAt || undefined,
      recurrenceEndAt: prismaSchedule.recurrenceEndAt || undefined,
      recurrenceCount: prismaSchedule.recurrenceCount || undefined,
      exceptionDates: prismaSchedule.exceptionDates || undefined,
      createdAt: prismaSchedule.createdAt,
      updatedAt: prismaSchedule.updatedAt,
    });
  }
}
