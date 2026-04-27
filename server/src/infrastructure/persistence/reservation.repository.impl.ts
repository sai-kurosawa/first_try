import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import {
  ReservationRepository,
  ReservationFilter,
} from '../../domain/reservation/reservation.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import {
  Reservation as PrismaReservation,
  Prisma,
  ReservationStatus as PrismaReservationStatus,
  CustomerStatus as PrismaCustomerStatus,
} from '@prisma/client';

@Injectable()
export class ReservationRepositoryImpl implements ReservationRepository {
  private readonly logger = new Logger(ReservationRepositoryImpl.name);

  constructor(private prisma: PrismaService) {}

  async create(reservation: Reservation): Promise<void> {
    this.logger.log(
      `Creating reservation - id: ${reservation.id}, sessionId: ${reservation.sessionId}, customerId: ${reservation.customerId}`,
    );

    try {
      await this.prisma.reservation.create({
        data: {
          id: reservation.id,
          sessionId: reservation.sessionId,
          customerId: reservation.customerId,
          name: reservation.name,
          email: reservation.email,
          phone: reservation.phone,
          nameKana: reservation.nameKana,
          gender: reservation.gender,
          birthDate: reservation.birthDate,
          age: reservation.age,
          notes: reservation.notes,
          referralSource: reservation.referralSource,
          referralSourceOther: reservation.referralSourceOther,
          purpose: reservation.purpose,
          purposeOther: reservation.purposeOther,
          isOptIn: reservation.isOptIn,
          scheduleId: reservation.scheduleId,
          courseId: reservation.courseId,
          storeId: reservation.storeId,
          organizationId: reservation.organizationId,
          participantCount: reservation.participantCount,
          status: reservation.status,
          confirmationCode: reservation.confirmationCode,
          selectedOptions: reservation.selectedOptions
            ? (reservation.selectedOptions as Prisma.InputJsonValue)
            : Prisma.DbNull,
          utmSource: reservation.utmSource,
          utmMedium: reservation.utmMedium,
          utmCampaign: reservation.utmCampaign,
          utmContent: reservation.utmContent,
          utmTerm: reservation.utmTerm,
          fingerprintId: reservation.fingerprintId,
          visitSessionId: reservation.visitSessionId,
          createdAt: reservation.createdAt,
          updatedAt: reservation.updatedAt,
        },
      });
      this.logger.log(`Reservation created successfully - id: ${reservation.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create reservation - id: ${reservation.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(reservation: Reservation): Promise<void> {
    this.logger.debug(
      `Updating reservation - id: ${reservation.id}, status: ${reservation.status}`,
    );

    try {
      await this.prisma.reservation.update({
        where: { id: reservation.id },
        data: {
          name: reservation.name,
          email: reservation.email,
          phone: reservation.phone,
          nameKana: reservation.nameKana,
          gender: reservation.gender,
          birthDate: reservation.birthDate,
          age: reservation.age,
          notes: reservation.notes,
          referralSource: reservation.referralSource,
          referralSourceOther: reservation.referralSourceOther,
          purpose: reservation.purpose,
          purposeOther: reservation.purposeOther,
          isOptIn: reservation.isOptIn,
          participantCount: reservation.participantCount,
          status: reservation.status,
          selectedOptions: reservation.selectedOptions
            ? (reservation.selectedOptions as Prisma.InputJsonValue)
            : Prisma.DbNull,
          utmSource: reservation.utmSource,
          utmMedium: reservation.utmMedium,
          utmCampaign: reservation.utmCampaign,
          utmContent: reservation.utmContent,
          utmTerm: reservation.utmTerm,
          fingerprintId: reservation.fingerprintId,
          visitSessionId: reservation.visitSessionId,
          updatedAt: reservation.updatedAt,
        },
      });
      this.logger.debug(`Reservation updated successfully - id: ${reservation.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update reservation - id: ${reservation.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting reservation - id: ${id}`);

    try {
      await this.prisma.reservation.delete({
        where: { id },
      });
      this.logger.log(`Reservation deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete reservation - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Reservation | null> {
    this.logger.debug(`Finding reservation by id: ${id}`);

    try {
      const reservation = await this.prisma.reservation.findUnique({
        where: { id },
      });

      if (!reservation) {
        this.logger.debug(`Reservation not found - id: ${id}`);
        return null;
      }

      this.logger.debug(`Reservation found - id: ${id}`);
      return this.toEntity(reservation);
    } catch (error) {
      this.logger.error(
        `Database error while finding reservation - id: ${id}`,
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
      filter?: ReservationFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Reservation[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.ReservationWhereInput = { organizationId };

    if (filter?.sessionId) {
      where.sessionId = filter.sessionId;
    }

    if (filter?.status) {
      where.status = filter.status as PrismaReservationStatus;
    }

    if (filter?.customerId) {
      where.customerId = filter.customerId;
    }

    if (filter?.courseId) {
      where.courseId = filter.courseId;
    }

    if (filter?.storeId) {
      where.storeId = filter.storeId;
    } else if (filter?.storeIds !== undefined) {
      // storeIdsが空配列の場合は、何もマッチしないようにする
      where.storeId = { in: filter.storeIds };
    }

    // 検索クエリ（q）でフィルタリング
    if (filter?.q) {
      const searchQuery = filter.q.trim();
      if (searchQuery) {
        const orConditions: Prisma.ReservationWhereInput[] = [
          { name: { contains: searchQuery, mode: 'insensitive' } },
          { email: { contains: searchQuery, mode: 'insensitive' } },
          { phone: { contains: searchQuery, mode: 'insensitive' } },
          { confirmationCode: { contains: searchQuery, mode: 'insensitive' } },
          { course: { name: { contains: searchQuery, mode: 'insensitive' } } },
        ];
        // UUID形式の場合はidでも検索
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(searchQuery)) {
          orConditions.push({ id: { equals: searchQuery } });
        }
        where.OR = orConditions;
      }
    }

    if (filter?.customerStatus) {
      where.customer = { status: filter.customerStatus as PrismaCustomerStatus };
    }

    // メニュー開始日の範囲でフィルタリング
    if (filter?.startTimeFrom || filter?.startTimeTo) {
      where.session = {};
      if (filter.startTimeFrom || filter.startTimeTo) {
        where.session.startAt = {};
        if (filter.startTimeFrom) {
          where.session.startAt.gte = filter.startTimeFrom;
        }
        if (filter.startTimeTo) {
          where.session.startAt.lte = filter.startTimeTo;
        }
      }
    }

    // ソートキーをマッピング（フロントエンドのソートキーをPrismaのフィールドに変換）
    const sortKeyMapping: Record<
      string,
      | Prisma.ReservationOrderByWithRelationInput
      | ((order: Prisma.SortOrder) => Prisma.ReservationOrderByWithRelationInput)
    > = {
      courseName: (order: Prisma.SortOrder) => ({ course: { name: order } }),
      sessionStartAt: (order: Prisma.SortOrder) => ({ session: { startAt: order } }),
      customerName: (order: Prisma.SortOrder) => ({ name: order }),
      customerEmail: (order: Prisma.SortOrder) => ({ email: order }),
      customerPhone: (order: Prisma.SortOrder) => ({ phone: order }),
    };

    let mappedOrderBy: Prisma.ReservationOrderByWithRelationInput | undefined;
    if (orderBy) {
      const key = Object.keys(orderBy)[0];
      const order = orderBy[key] as Prisma.SortOrder;

      const mapping = sortKeyMapping[key];
      if (typeof mapping === 'function') {
        mappedOrderBy = mapping(order);
      } else {
        // 予約テーブルに存在するフィールドはそのまま使用
        mappedOrderBy = { [key]: order } as Prisma.ReservationOrderByWithRelationInput;
      }
    }

    // 検索クエリまたは日付範囲検索がある場合は、コース情報と予約枠情報を含める必要がある
    const include =
      filter?.q || filter?.startTimeFrom || filter?.startTimeTo || filter?.customerStatus
        ? { course: true, session: true, customer: !!filter?.customerStatus }
        : undefined;

    const [reservations, total] = await this.prisma.$transaction([
      this.prisma.reservation.findMany({
        where,
        skip,
        take,
        orderBy: mappedOrderBy || { createdAt: 'desc' },
        include,
      }),
      this.prisma.reservation.count({ where }),
    ]);

    return [reservations.map((reservation) => this.toEntity(reservation)), total];
  }

  async findBySessionId(sessionId: string): Promise<Reservation[]> {
    const reservations = await this.prisma.reservation.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
    });

    return reservations.map((reservation) => this.toEntity(reservation));
  }

  async findByScheduleId(scheduleId: string): Promise<Reservation[]> {
    const reservations = await this.prisma.reservation.findMany({
      where: { scheduleId },
      orderBy: { createdAt: 'desc' },
    });

    return reservations.map((reservation) => this.toEntity(reservation));
  }

  async findByCustomerId(customerId: string): Promise<Reservation[]> {
    const reservations = await this.prisma.reservation.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
    });

    return reservations.map((reservation) => this.toEntity(reservation));
  }

  async countBySessionId(sessionId: string): Promise<number> {
    const total = await this.prisma.reservation.aggregate({
      where: {
        sessionId,
        status: { notIn: [ReservationStatus.CANCELLED, ReservationStatus.NO_SHOW] },
      },
      _sum: { participantCount: true },
    });
    return total._sum.participantCount || 0;
  }

  async countBySessionIds(sessionIds: string[]): Promise<Map<string, number>> {
    if (sessionIds.length === 0) {
      return new Map();
    }

    const results = await this.prisma.reservation.groupBy({
      by: ['sessionId'],
      where: {
        sessionId: { in: sessionIds },
        status: { notIn: [ReservationStatus.CANCELLED, ReservationStatus.NO_SHOW] },
      },
      _sum: {
        participantCount: true,
      },
    });

    const countMap = new Map<string, number>();
    // 全ての予約枠IDに対して0で初期化
    sessionIds.forEach((sessionId) => {
      countMap.set(sessionId, 0);
    });

    // 結果をマップに設定
    results.forEach((result) => {
      countMap.set(result.sessionId, result._sum.participantCount || 0);
    });

    return countMap;
  }

  /**
   * @deprecated Use create/update instead. Kept for backward compatibility with general module.
   */
  async save(reservation: Reservation): Promise<Reservation> {
    const existing = await this.prisma.reservation.findUnique({
      where: { id: reservation.id },
    });

    if (existing) {
      const updated = await this.prisma.reservation.update({
        where: { id: reservation.id },
        data: {
          sessionId: reservation.sessionId,
          customerId: reservation.customerId,
          name: reservation.name,
          email: reservation.email,
          phone: reservation.phone,
          nameKana: reservation.nameKana,
          gender: reservation.gender,
          birthDate: reservation.birthDate,
          age: reservation.age,
          notes: reservation.notes,
          referralSource: reservation.referralSource,
          referralSourceOther: reservation.referralSourceOther,
          purpose: reservation.purpose,
          purposeOther: reservation.purposeOther,
          isOptIn: reservation.isOptIn,
          scheduleId: reservation.scheduleId,
          courseId: reservation.courseId,
          storeId: reservation.storeId,
          organizationId: reservation.organizationId,
          participantCount: reservation.participantCount,
          status: reservation.status,
          confirmationCode: reservation.confirmationCode,
          selectedOptions: reservation.selectedOptions
            ? (reservation.selectedOptions as Prisma.InputJsonValue)
            : Prisma.DbNull,
          utmSource: reservation.utmSource,
          utmMedium: reservation.utmMedium,
          utmCampaign: reservation.utmCampaign,
          utmContent: reservation.utmContent,
          utmTerm: reservation.utmTerm,
          fingerprintId: reservation.fingerprintId,
          visitSessionId: reservation.visitSessionId,
          updatedAt: reservation.updatedAt,
        },
      });
      return this.toEntity(updated);
    } else {
      const created = await this.prisma.reservation.create({
        data: {
          id: reservation.id,
          sessionId: reservation.sessionId,
          customerId: reservation.customerId,
          name: reservation.name,
          email: reservation.email,
          phone: reservation.phone,
          nameKana: reservation.nameKana,
          gender: reservation.gender,
          birthDate: reservation.birthDate,
          age: reservation.age,
          notes: reservation.notes,
          referralSource: reservation.referralSource,
          referralSourceOther: reservation.referralSourceOther,
          purpose: reservation.purpose,
          purposeOther: reservation.purposeOther,
          isOptIn: reservation.isOptIn,
          scheduleId: reservation.scheduleId,
          courseId: reservation.courseId,
          storeId: reservation.storeId,
          organizationId: reservation.organizationId,
          participantCount: reservation.participantCount,
          status: reservation.status,
          confirmationCode: reservation.confirmationCode,
          selectedOptions: reservation.selectedOptions
            ? (reservation.selectedOptions as Prisma.InputJsonValue)
            : Prisma.DbNull,
          utmSource: reservation.utmSource,
          utmMedium: reservation.utmMedium,
          utmCampaign: reservation.utmCampaign,
          utmContent: reservation.utmContent,
          utmTerm: reservation.utmTerm,
          fingerprintId: reservation.fingerprintId,
          visitSessionId: reservation.visitSessionId,
          createdAt: reservation.createdAt,
          updatedAt: reservation.updatedAt,
        },
      });
      return this.toEntity(created);
    }
  }

  private toEntity(prismaReservation: PrismaReservation): Reservation {
    return Reservation.reconstitute({
      id: prismaReservation.id,
      sessionId: prismaReservation.sessionId,
      customerId: prismaReservation.customerId,
      name: prismaReservation.name ?? undefined,
      email: prismaReservation.email,
      phone: prismaReservation.phone ?? undefined,
      nameKana: prismaReservation.nameKana ?? undefined,
      gender: prismaReservation.gender ?? undefined,
      birthDate: prismaReservation.birthDate ?? undefined,
      age: prismaReservation.age ?? undefined,
      notes: prismaReservation.notes ?? undefined,
      referralSource: prismaReservation.referralSource ?? undefined,
      referralSourceOther: prismaReservation.referralSourceOther ?? undefined,
      purpose: prismaReservation.purpose ?? undefined,
      purposeOther: prismaReservation.purposeOther ?? undefined,
      isOptIn: prismaReservation.isOptIn,
      scheduleId: prismaReservation.scheduleId,
      courseId: prismaReservation.courseId,
      storeId: prismaReservation.storeId,
      organizationId: prismaReservation.organizationId,
      participantCount: prismaReservation.participantCount,
      status: prismaReservation.status as ReservationStatus,
      confirmationCode: prismaReservation.confirmationCode,
      selectedOptions: prismaReservation.selectedOptions as Record<string, unknown> | undefined,
      utmSource: prismaReservation.utmSource ?? undefined,
      utmMedium: prismaReservation.utmMedium ?? undefined,
      utmCampaign: prismaReservation.utmCampaign ?? undefined,
      utmContent: prismaReservation.utmContent ?? undefined,
      utmTerm: prismaReservation.utmTerm ?? undefined,
      fingerprintId: prismaReservation.fingerprintId ?? undefined,
      visitSessionId: prismaReservation.visitSessionId ?? undefined,
      createdAt: prismaReservation.createdAt,
      updatedAt: prismaReservation.updatedAt,
    });
  }
}
