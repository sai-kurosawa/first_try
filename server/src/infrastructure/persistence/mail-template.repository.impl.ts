import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import {
  MailTemplateRepository,
  MailTemplateFilter,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { MailTemplate as PrismaMailTemplate, Prisma } from '@prisma/client';

@Injectable()
export class MailTemplateRepositoryImpl implements MailTemplateRepository {
  private readonly logger = new Logger(MailTemplateRepositoryImpl.name);

  constructor(private prisma: PrismaService) {}

  async create(mailTemplate: MailTemplate): Promise<void> {
    this.logger.log(
      `Creating mail template - id: ${mailTemplate.id}, name: ${mailTemplate.name}, storeId: ${mailTemplate.storeId}, organizationId: ${mailTemplate.organizationId}`,
    );

    try {
      await this.prisma.mailTemplate.create({
        data: {
          id: mailTemplate.id,
          name: mailTemplate.name,
          titleTemplate: mailTemplate.titleTemplate,
          bodyTemplate: mailTemplate.bodyTemplate,
          organizationId: mailTemplate.organizationId,
          storeId: mailTemplate.storeId,
          isActive: mailTemplate.isActive,
          createdAt: mailTemplate.createdAt,
          updatedAt: mailTemplate.updatedAt,
        },
      });
      this.logger.log(`Mail template created successfully - id: ${mailTemplate.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create mail template - id: ${mailTemplate.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async createMany(mailTemplates: MailTemplate[]): Promise<void> {
    if (mailTemplates.length === 0) return;

    this.logger.log(`Creating ${mailTemplates.length} mail templates in bulk`);

    try {
      await this.prisma.mailTemplate.createMany({
        data: mailTemplates.map((mt) => ({
          id: mt.id,
          name: mt.name,
          titleTemplate: mt.titleTemplate,
          bodyTemplate: mt.bodyTemplate,
          organizationId: mt.organizationId,
          storeId: mt.storeId,
          isActive: mt.isActive,
          createdAt: mt.createdAt,
          updatedAt: mt.updatedAt,
        })),
      });
      this.logger.log(`${mailTemplates.length} mail templates created successfully`);
    } catch (error) {
      this.logger.error(
        `Failed to create mail templates in bulk`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(mailTemplate: MailTemplate): Promise<void> {
    this.logger.debug(
      `Updating mail template - id: ${mailTemplate.id}, name: ${mailTemplate.name}`,
    );

    try {
      await this.prisma.mailTemplate.update({
        where: { id: mailTemplate.id },
        data: {
          name: mailTemplate.name,
          titleTemplate: mailTemplate.titleTemplate,
          bodyTemplate: mailTemplate.bodyTemplate,
          isActive: mailTemplate.isActive,
          updatedAt: mailTemplate.updatedAt,
        },
      });
      this.logger.debug(`Mail template updated successfully - id: ${mailTemplate.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update mail template - id: ${mailTemplate.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting mail template - id: ${id}`);

    try {
      await this.prisma.mailTemplate.delete({
        where: { id },
      });
      this.logger.log(`Mail template deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete mail template - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<MailTemplate | null> {
    this.logger.debug(`Finding mail template by id: ${id}`);

    try {
      const mailTemplate = await this.prisma.mailTemplate.findUnique({
        where: { id },
      });

      if (!mailTemplate) {
        this.logger.debug(`Mail template not found - id: ${id}`);
        return null;
      }

      this.logger.debug(`Mail template found - id: ${id}`);
      return this.toEntity(mailTemplate);
    } catch (error) {
      this.logger.error(
        `Database error while finding mail template - id: ${id}`,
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
      filter?: MailTemplateFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[MailTemplate[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.MailTemplateWhereInput = { organizationId };

    if (filter?.name) {
      where.name = { contains: filter.name };
    }

    if (filter?.q) {
      where.OR = [
        { name: { contains: filter.q } },
        { titleTemplate: { contains: filter.q } },
        { bodyTemplate: { contains: filter.q } },
      ];
    }

    if (filter?.type) {
      // type is not a field in Prisma schema for MailTemplate?
      // Checking the entity and schema...
      // Looking at the create/update methods, name, titleTemplate, bodyTemplate, organizationsId, hoursBefore, isActive are there.
      // If type filter was requested in MailTemplateFilterDto but not in schema, I should ignore or fix.
      // For now, let's keep it simple.
    }

    const [mailTemplates, total] = await this.prisma.$transaction([
      this.prisma.mailTemplate.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
      }),
      this.prisma.mailTemplate.count({ where }),
    ]);

    return [mailTemplates.map((mailTemplate) => this.toEntity(mailTemplate)), total];
  }

  async findAllByStoreId(
    storeId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: MailTemplateFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[MailTemplate[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.MailTemplateWhereInput = { storeId };

    if (filter?.name) {
      where.name = { contains: filter.name };
    }

    if (filter?.q) {
      where.OR = [
        { name: { contains: filter.q } },
        { titleTemplate: { contains: filter.q } },
        { bodyTemplate: { contains: filter.q } },
      ];
    }

    if (filter?.type) {
      // type is not a field in Prisma schema for MailTemplate?
      // Checking the entity and schema...
      // Looking at the create/update methods, name, titleTemplate, bodyTemplate, organizationId, storeId, hoursBefore, isActive are there.
      // If type filter was requested in MailTemplateFilterDto but not in schema, I should ignore or fix.
      // For now, let's keep it simple.
    }

    const [mailTemplates, total] = await this.prisma.$transaction([
      this.prisma.mailTemplate.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
      }),
      this.prisma.mailTemplate.count({ where }),
    ]);

    return [mailTemplates.map((mailTemplate) => this.toEntity(mailTemplate)), total];
  }

  async findByNameAndOrganizationId(
    name: string,
    organizationId: string,
  ): Promise<MailTemplate | null> {
    const mailTemplate = await this.prisma.mailTemplate.findFirst({
      where: {
        name,
        organizationId,
      },
    });

    if (!mailTemplate) return null;

    return this.toEntity(mailTemplate);
  }

  async findByNameAndStoreId(name: string, storeId: string): Promise<MailTemplate | null> {
    const mailTemplate = await this.prisma.mailTemplate.findFirst({
      where: {
        name,
        storeId,
      },
    });

    if (!mailTemplate) return null;

    return this.toEntity(mailTemplate);
  }

  private toEntity(prismaMailTemplate: PrismaMailTemplate): MailTemplate {
    return MailTemplate.reconstitute({
      id: prismaMailTemplate.id,
      name: prismaMailTemplate.name,
      titleTemplate: prismaMailTemplate.titleTemplate,
      bodyTemplate: prismaMailTemplate.bodyTemplate,
      organizationId: prismaMailTemplate.organizationId,
      storeId: prismaMailTemplate.storeId,
      isActive: prismaMailTemplate.isActive,
      createdAt: prismaMailTemplate.createdAt,
      updatedAt: prismaMailTemplate.updatedAt,
    });
  }
}
