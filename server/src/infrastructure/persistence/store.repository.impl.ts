import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { StoreRepository, StoreFilter } from '../../domain/store/store.repository';
import { Store, StoreHours } from '../../domain/store/store.entity';
import { Store as PrismaStore, Prisma } from '@prisma/client';

@Injectable()
export class StoreRepositoryImpl implements StoreRepository {
  private readonly logger = new Logger(StoreRepositoryImpl.name);

  constructor(private prisma: PrismaService) {}

  async create(store: Store): Promise<void> {
    this.logger.log(
      `Creating store - id: ${store.id}, code: ${store.code}, name: ${store.name}, organizationId: ${store.organizationId}`,
    );

    try {
      await this.prisma.store.create({
        data: {
          id: store.id,
          code: store.code,
          name: store.name,
          organizationId: store.organizationId,
          email: store.email,
          postalCode: store.postalCode,
          prefecture: store.prefecture,
          address: store.address,
          phone: store.phone,
          logo: store.logo,
          siteName: store.siteName,
          description: store.description,
          imageUrl: store.imageUrl,
          courseListImageUrl: store.courseListImageUrl,
          courseListDescription: store.courseListDescription,
          mainColor: store.mainColor,
          returnUrl: store.returnUrl,
          contactUrl: store.contactUrl,
          ga4MeasurementId: store.ga4MeasurementId,
          gtmContainerId: store.gtmContainerId,
          metaPixelId: store.metaPixelId,
          customScript: store.customScript,
          conversionScript: store.conversionScript,
          isActive: store.isActive,
          hours: store.hours ? (store.hours as Prisma.InputJsonValue) : Prisma.DbNull,
          startTime: store.startTime,
          endTime: store.endTime,
          calendarSlotMinutes: store.calendarSlotMinutes,
          createdAt: store.createdAt,
          updatedAt: store.updatedAt,
        },
      });
      this.logger.log(`Store created successfully - id: ${store.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create store - id: ${store.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(store: Store): Promise<void> {
    this.logger.debug(`Updating store - id: ${store.id}, name: ${store.name}`);

    try {
      await this.prisma.store.update({
        where: { id: store.id },
        data: {
          code: store.code,
          name: store.name,
          email: store.email,
          postalCode: store.postalCode,
          prefecture: store.prefecture,
          address: store.address,
          phone: store.phone,
          logo: store.logo,
          siteName: store.siteName,
          description: store.description,
          imageUrl: store.imageUrl,
          courseListImageUrl: store.courseListImageUrl,
          courseListDescription: store.courseListDescription,
          mainColor: store.mainColor,
          returnUrl: store.returnUrl,
          contactUrl: store.contactUrl,
          ga4MeasurementId: store.ga4MeasurementId,
          gtmContainerId: store.gtmContainerId,
          metaPixelId: store.metaPixelId,
          customScript: store.customScript,
          conversionScript: store.conversionScript,
          isActive: store.isActive,
          hours: store.hours ? (store.hours as Prisma.InputJsonValue) : Prisma.DbNull,
          startTime: store.startTime,
          endTime: store.endTime,
          calendarSlotMinutes: store.calendarSlotMinutes,
          updatedAt: store.updatedAt,
        },
      });
      this.logger.debug(`Store updated successfully - id: ${store.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update store - id: ${store.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting store - id: ${id}`);

    try {
      await this.prisma.store.delete({
        where: { id },
      });
      this.logger.log(`Store deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete store - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Store | null> {
    this.logger.debug(`Finding store by id: ${id}`);

    try {
      const store = await this.prisma.store.findUnique({
        where: { id },
      });

      if (!store) {
        this.logger.debug(`Store not found - id: ${id}`);
        return null;
      }

      this.logger.debug(`Store found - id: ${id}`);
      return this.toEntity(store);
    } catch (error) {
      this.logger.error(
        `Database error while finding store - id: ${id}`,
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
      filter?: StoreFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Store[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.StoreWhereInput = { organizationId };

    if (filter?.q) {
      where.OR = [{ name: { contains: filter.q } }, { code: { contains: filter.q } }];
    } else if (filter?.name) {
      where.name = { contains: filter.name };
    }

    if (filter?.isActive !== undefined) {
      where.isActive = filter.isActive;
    }

    const [stores, total] = await this.prisma.$transaction([
      this.prisma.store.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
      }),
      this.prisma.store.count({ where }),
    ]);

    return [stores.map((store) => this.toEntity(store)), total];
  }

  async findByCode(code: string, organizationId: string): Promise<Store | null> {
    this.logger.debug(`Finding store by code: ${code}, organizationId: ${organizationId}`);

    try {
      const store = await this.prisma.store.findUnique({
        where: {
          code_organizationId: {
            code,
            organizationId,
          },
        },
      });

      if (!store) {
        this.logger.debug(`Store not found - code: ${code}, organizationId: ${organizationId}`);
        return null;
      }

      this.logger.debug(`Store found - code: ${code}, id: ${store.id}`);
      return this.toEntity(store);
    } catch (error) {
      this.logger.error(
        `Database error while finding store by code - code: ${code}, organizationId: ${organizationId}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toEntity(prismaStore: PrismaStore): Store {
    return Store.reconstitute({
      id: prismaStore.id,
      code: prismaStore.code,
      name: prismaStore.name,
      organizationId: prismaStore.organizationId,
      email: prismaStore.email,
      postalCode: prismaStore.postalCode,
      prefecture: prismaStore.prefecture,
      address: prismaStore.address,
      phone: prismaStore.phone,
      logo: prismaStore.logo,
      siteName: prismaStore.siteName,
      description: prismaStore.description,
      imageUrl: prismaStore.imageUrl,
      courseListImageUrl: prismaStore.courseListImageUrl,
      courseListDescription: prismaStore.courseListDescription,
      mainColor: prismaStore.mainColor,
      returnUrl: prismaStore.returnUrl,
      contactUrl: prismaStore.contactUrl,
      ga4MeasurementId: prismaStore.ga4MeasurementId,
      gtmContainerId: prismaStore.gtmContainerId,
      metaPixelId: prismaStore.metaPixelId,
      customScript: prismaStore.customScript,
      conversionScript: prismaStore.conversionScript,
      isActive: prismaStore.isActive,
      hours: prismaStore.hours as StoreHours,
      startTime: prismaStore.startTime,
      endTime: prismaStore.endTime,
      calendarSlotMinutes: prismaStore.calendarSlotMinutes,
      createdAt: prismaStore.createdAt,
      updatedAt: prismaStore.updatedAt,
    });
  }
}
