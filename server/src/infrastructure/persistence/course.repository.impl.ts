import { Injectable, Logger } from '@nestjs/common';
import { CourseRepository, CourseFilter } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { PrismaService } from './prisma.service';
import { Course as PrismaCourse, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class CourseRepositoryImpl implements CourseRepository {
  private readonly logger = new Logger(CourseRepositoryImpl.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(course: Course): Promise<Course> {
    this.logger.log(
      `Creating course - id: ${course.id}, name: ${course.name}, storeId: ${course.storeId}, organizationId: ${course.organizationId}`,
    );

    try {
      const data = await this.prisma.course.create({
        data: {
          id: course.id,
          name: course.name,
          description: course.description,
          storeId: course.storeId,
          rank: course.rank,
          capacity: course.capacity,
          duration: course.duration,
          basePrice: new Decimal(course.basePrice),
          organizationId: course.organizationId,
          ...(course.categoryId && { categoryId: course.categoryId }),
          requirements: course.requirements,
          itemsToBring: course.itemsToBring,
          notes: course.notes,
          imageUrl: course.imageUrl,
          videoUrl: course.videoUrl,
          courseListImageUrl: course.courseListImageUrl,
          courseListDescription: course.courseListDescription,
          isActive: course.isActive,
          validStartAt: course.validStartAt,
          validEndAt: course.validEndAt,
          isCancellable: course.isCancellable,
          cancelHours: course.cancelHours,
          acceptStartDays: course.acceptStartDays,
          acceptHours: course.acceptHours,
          reservationFormFields: course.reservationFormFields
            ? (course.reservationFormFields as Prisma.InputJsonValue)
            : Prisma.DbNull,
          bookingPageDescription: course.bookingPageDescription ?? null,
          showName: course.showName,
          showNameKana: course.showNameKana,
          showGender: course.showGender,
          showBirthDate: course.showBirthDate,
          showAge: course.showAge,
          showPhone: course.showPhone,
          showNotes: course.showNotes,
          showReferralSource: course.showReferralSource,
          showPurpose: course.showPurpose,
          showParticipantCount: course.showParticipantCount,
          confirmationMailTemplateId: course.confirmationMailTemplateId,
          cancelMailTemplateId: course.cancelMailTemplateId,
          createdAt: course.createdAt,
          updatedAt: course.updatedAt,
        },
      });
      this.logger.log(`Course created successfully - id: ${course.id}`);
      return this.toEntity(data);
    } catch (error) {
      this.logger.error(
        `Failed to create course - id: ${course.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(course: Course): Promise<Course> {
    this.logger.debug(`Updating course - id: ${course.id}, name: ${course.name}`);

    try {
      const data = await this.prisma.course.update({
        where: { id: course.id },
        data: {
          name: course.name,
          description: course.description,
          storeId: course.storeId,
          rank: course.rank,
          capacity: course.capacity,
          duration: course.duration,
          basePrice: new Decimal(course.basePrice),
          ...(course.categoryId !== undefined && { categoryId: course.categoryId || null }),
          requirements: course.requirements,
          itemsToBring: course.itemsToBring,
          notes: course.notes,
          imageUrl: course.imageUrl,
          videoUrl: course.videoUrl,
          courseListImageUrl: course.courseListImageUrl,
          courseListDescription: course.courseListDescription,
          isActive: course.isActive,
          validStartAt: course.validStartAt,
          validEndAt: course.validEndAt,
          isCancellable: course.isCancellable,
          cancelHours: course.cancelHours,
          acceptStartDays: course.acceptStartDays,
          acceptHours: course.acceptHours,
          reservationFormFields: course.reservationFormFields
            ? (course.reservationFormFields as Prisma.InputJsonValue)
            : Prisma.DbNull,
          bookingPageDescription: course.bookingPageDescription ?? null,
          showName: course.showName,
          showNameKana: course.showNameKana,
          showGender: course.showGender,
          showBirthDate: course.showBirthDate,
          showAge: course.showAge,
          showPhone: course.showPhone,
          showNotes: course.showNotes,
          showReferralSource: course.showReferralSource,
          showPurpose: course.showPurpose,
          showParticipantCount: course.showParticipantCount,
          confirmationMailTemplateId: course.confirmationMailTemplateId,
          cancelMailTemplateId: course.cancelMailTemplateId,
          updatedAt: course.updatedAt,
        },
      });
      this.logger.debug(`Course updated successfully - id: ${course.id}`);
      return this.toEntity(data);
    } catch (error) {
      this.logger.error(
        `Failed to update course - id: ${course.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting course - id: ${id}`);

    try {
      await this.prisma.course.delete({
        where: { id },
      });
      this.logger.log(`Course deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete course - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Course | null> {
    this.logger.debug(`Finding course by id: ${id}`);

    try {
      const data = await this.prisma.course.findUnique({
        where: { id },
      });
      if (!data) {
        this.logger.debug(`Course not found - id: ${id}`);
        return null;
      }
      this.logger.debug(`Course found - id: ${id}`);
      return this.toEntity(data);
    } catch (error) {
      this.logger.error(
        `Database error while finding course - id: ${id}`,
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
      filter?: CourseFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[(Course & { categoryName?: string; storeName?: string })[], number]> {
    const { skip, take, filter, orderBy: rawOrderBy } = params || {};

    const where: Prisma.CourseWhereInput = { organizationId };

    if (filter?.name || filter?.q) {
      where.name = { contains: filter.q || filter.name };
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

    let orderBy: Prisma.CourseOrderByWithRelationInput | undefined;
    if (rawOrderBy) {
      const key = Object.keys(rawOrderBy)[0];
      const order = rawOrderBy[key];
      if (key === 'categoryName') {
        orderBy = { category: { name: order } };
      } else if (key === 'storeName') {
        orderBy = { store: { name: order } };
      } else {
        orderBy = { [key]: order };
      }
    }

    const [courses, total] = await this.prisma.$transaction([
      this.prisma.course.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
        include: {
          category: true,
          store: true,
        },
      }),
      this.prisma.course.count({ where }),
    ]);

    return [
      courses.map((item) => {
        const entity = this.toEntity(item);
        const itemWithRelations = item as PrismaCourse & {
          category?: { name: string } | null;
          store?: { name: string } | null;
        };
        return Object.assign(entity, {
          categoryName: itemWithRelations.category?.name,
          storeName: itemWithRelations.store?.name,
        });
      }),
      total,
    ];
  }

  private toEntity(data: PrismaCourse): Course {
    return Course.reconstitute({
      id: data.id,
      name: data.name,
      description: data.description,
      categoryId: data.categoryId ?? undefined,
      storeId: data.storeId,
      rank: data.rank,
      capacity: data.capacity,
      duration: data.duration,
      basePrice: data.basePrice.toNumber(),
      organizationId: data.organizationId,
      requirements: data.requirements ?? undefined,
      itemsToBring: data.itemsToBring ?? undefined,
      notes: data.notes ?? undefined,
      imageUrl: data.imageUrl ?? undefined,
      videoUrl: data.videoUrl ?? undefined,
      courseListImageUrl: data.courseListImageUrl ?? undefined,
      courseListDescription: data.courseListDescription ?? undefined,
      isActive: data.isActive,
      validStartAt: data.validStartAt ?? undefined,
      validEndAt: data.validEndAt ?? undefined,
      isCancellable: data.isCancellable,
      cancelHours: data.cancelHours ?? undefined,
      acceptStartDays: data.acceptStartDays ?? undefined,
      acceptHours: data.acceptHours ?? undefined,
      reservationFormFields:
        (data.reservationFormFields as Record<string, unknown> | null) ?? undefined,
      bookingPageDescription: data.bookingPageDescription ?? undefined,
      showName: data.showName,
      showNameKana: data.showNameKana,
      showGender: data.showGender,
      showBirthDate: data.showBirthDate,
      showAge: data.showAge,
      showPhone: data.showPhone,
      showNotes: data.showNotes,
      showReferralSource: data.showReferralSource,
      showPurpose: data.showPurpose,
      showParticipantCount: data.showParticipantCount,
      confirmationMailTemplateId: data.confirmationMailTemplateId ?? undefined,
      cancelMailTemplateId: data.cancelMailTemplateId ?? undefined,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}
