import { Injectable, Logger } from '@nestjs/common';
import {
  SessionRepository,
  SessionWithDetails,
  SessionFilter,
} from '../../domain/session/session.repository';
import { Session } from '../../domain/session/session.entity';
import { PrismaService } from './prisma.service';
import { Prisma, Session as PrismaSession } from '@prisma/client';

@Injectable()
export class SessionRepositoryImpl implements SessionRepository {
  private readonly logger = new Logger(SessionRepositoryImpl.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(session: Session): Promise<void> {
    this.logger.log(
      `Creating session - id: ${session.id}, scheduleId: ${session.scheduleId}, courseId: ${session.courseId}, startAt: ${session.startAt.toISOString()}`,
    );

    try {
      await this.prisma.session.create({
        data: {
          id: session.id,
          scheduleId: session.scheduleId,
          courseId: session.courseId,
          storeId: session.storeId,
          organizationId: session.organizationId,
          startAt: session.startAt,
          endAt: session.endAt,
          isActive: session.isActive,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
        },
      });
      this.logger.log(`Session created successfully - id: ${session.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create session - id: ${session.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(session: Session): Promise<void> {
    this.logger.debug(
      `Updating session - id: ${session.id}, startAt: ${session.startAt.toISOString()}`,
    );

    try {
      await this.prisma.session.update({
        where: { id: session.id },
        data: {
          scheduleId: session.scheduleId,
          courseId: session.courseId,
          storeId: session.storeId,
          startAt: session.startAt,
          endAt: session.endAt,
          isActive: session.isActive,
          updatedAt: session.updatedAt,
        },
      });
      this.logger.debug(`Session updated successfully - id: ${session.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update session - id: ${session.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Session | null> {
    this.logger.debug(`Finding session by id: ${id}`);

    try {
      const session = await this.prisma.session.findUnique({
        where: { id },
      });
      if (!session) {
        this.logger.debug(`Session not found - id: ${id}`);
        return null;
      }
      this.logger.debug(`Session found - id: ${id}`);
      return this.toDomain(session);
    } catch (error) {
      this.logger.error(
        `Database error while finding session - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findByIdWithDetails(id: string): Promise<SessionWithDetails | null> {
    this.logger.debug(`Finding session with details by id: ${id}`);

    try {
      const session = await this.prisma.session.findUnique({
        where: { id },
        include: {
          course: true,
          store: true,
          organization: true,
        },
      });

      if (!session) {
        this.logger.debug(`Session not found - id: ${id}`);
        return null;
      }

      this.logger.debug(
        `Session found with details - id: ${id}, courseName: ${session.course.name}`,
      );
      return {
        session: this.toDomain(session),
        courseName: session.course.name,
        courseId: session.courseId,
        storeName: session.store.name,
        storeId: session.storeId,
      };
    } catch (error) {
      this.logger.error(
        `Database error while finding session with details - id: ${id}`,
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
      filter?: SessionFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Session[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.SessionWhereInput = { organizationId };

    if (filter?.scheduleId) {
      where.scheduleId = filter.scheduleId;
    }

    if (filter?.courseId) {
      where.courseId = filter.courseId;
    }

    if (filter?.q) {
      where.course = {
        name: { contains: filter.q },
      };
    }

    if (filter?.storeId) {
      where.storeId = filter.storeId;
    } else if (filter?.storeIds !== undefined) {
      // storeIdsが空配列の場合は、何もマッチしないようにする
      where.storeId = { in: filter.storeIds };
    }

    if (filter?.startTimeFrom || filter?.startTimeTo) {
      where.startAt = {};
      if (filter.startTimeFrom) {
        where.startAt.gte = filter.startTimeFrom;
      }
      if (filter.startTimeTo) {
        where.startAt.lte = filter.startTimeTo;
      }
    }

    // ソートキーをマッピング（フロントエンドのソートキーをPrismaのフィールドに変換）
    let mappedOrderBy: Prisma.SessionOrderByWithRelationInput | undefined;
    if (orderBy) {
      const key = Object.keys(orderBy)[0];
      const order = orderBy[key] as Prisma.SortOrder;

      if (key === 'courseName') {
        mappedOrderBy = { course: { name: order } };
      } else {
        mappedOrderBy = { [key]: order } as Prisma.SessionOrderByWithRelationInput;
      }
    }

    const [sessions, total] = await this.prisma.$transaction([
      this.prisma.session.findMany({
        where,
        skip,
        take,
        orderBy: mappedOrderBy || { startAt: 'asc' },
        include: {
          course: true,
        },
      }),
      this.prisma.session.count({ where }),
    ]);

    // コース情報を含めて返す（N+1問題を回避）
    const sessionsWithCourseName = sessions.map((session) => {
      const domainSession = this.toDomain(session);
      const sessionWithCourse = session as PrismaSession & {
        course: { name: string };
      };
      return Object.assign(domainSession, {
        courseName: sessionWithCourse.course.name,
      });
    });

    return [sessionsWithCourseName, total] as [Array<Session & { courseName: string }>, number];
  }

  async findAllWithDetails(
    organizationId: string,
    options?: {
      scheduleId?: string;
      courseId?: string;
      storeId?: string;
      startTimeAfter?: Date;
      startTimeBefore?: Date;
    },
  ): Promise<SessionWithDetails[]> {
    const where: Prisma.SessionWhereInput = { organizationId };

    if (options?.scheduleId) {
      where.scheduleId = options.scheduleId;
    }

    // 非正規化フィールドを直接参照
    if (options?.courseId) {
      where.courseId = options.courseId;
    }

    if (options?.storeId) {
      where.storeId = options.storeId;
    }

    if (options?.startTimeAfter || options?.startTimeBefore) {
      where.startAt = {};
      if (options.startTimeAfter) {
        where.startAt.gte = options.startTimeAfter;
      }
      if (options.startTimeBefore) {
        where.startAt.lte = options.startTimeBefore;
      }
    }

    const sessions = await this.prisma.session.findMany({
      where,
      orderBy: { startAt: 'asc' },
      include: {
        course: true,
        store: true,
        organization: true,
      },
    });

    return sessions.map((session) => ({
      session: this.toDomain(session),
      courseName: session.course.name,
      courseId: session.courseId,
      storeName: session.store.name,
      storeId: session.storeId,
    }));
  }

  async findByScheduleId(scheduleId: string, organizationId: string): Promise<Session[]> {
    const sessions = await this.prisma.session.findMany({
      where: { scheduleId, organizationId },
    });
    return sessions.map((session) => this.toDomain(session));
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting session - id: ${id}`);

    try {
      await this.prisma.session.delete({
        where: { id },
      });
      this.logger.log(`Session deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete session - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toDomain(prismaSession: {
    id: string;
    scheduleId: string;
    courseId: string;
    storeId: string;
    organizationId: string;
    startAt: Date;
    endAt: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): Session {
    return Session.reconstitute({
      id: prismaSession.id,
      scheduleId: prismaSession.scheduleId,
      courseId: prismaSession.courseId,
      storeId: prismaSession.storeId,
      organizationId: prismaSession.organizationId,
      startAt: prismaSession.startAt,
      endAt: prismaSession.endAt,
      isActive: prismaSession.isActive,
      createdAt: prismaSession.createdAt,
      updatedAt: prismaSession.updatedAt,
    });
  }
}
