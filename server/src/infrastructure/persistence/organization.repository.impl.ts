import { Injectable, Logger } from '@nestjs/common';
import {
  OrganizationRepository,
  OrganizationFilter,
} from '@domain/organization/organization.repository';
import { Organization } from '@domain/organization/organization.entity';
import { PrismaService } from './prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class OrganizationRepositoryImpl implements OrganizationRepository {
  private readonly logger = new Logger(OrganizationRepositoryImpl.name);

  constructor(private readonly prisma: PrismaService) {}

  async findByCode(code: string): Promise<Organization | null> {
    this.logger.debug(`Finding organization by code: ${code}`);

    try {
      const org = await this.prisma.organization.findUnique({
        where: { code },
      });

      if (!org) {
        this.logger.debug(`Organization not found - code: ${code}`);
        return null;
      }

      this.logger.debug(`Organization found - code: ${code}, id: ${org.id}`);
      return this.toDomain(org);
    } catch (error) {
      this.logger.error(
        `Database error while finding organization by code - code: ${code}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Organization | null> {
    this.logger.debug(`Finding organization by id: ${id}`);

    try {
      const org = await this.prisma.organization.findUnique({
        where: { id },
      });

      if (!org) {
        this.logger.debug(`Organization not found - id: ${id}`);
        return null;
      }

      this.logger.debug(`Organization found - id: ${id}`);
      return this.toDomain(org);
    } catch (error) {
      this.logger.error(
        `Database error while finding organization by id - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
    filter?: OrganizationFilter;
    orderBy?: { [key: string]: 'asc' | 'desc' };
  }): Promise<[Organization[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.OrganizationWhereInput = {};

    if (filter?.name) {
      where.name = { contains: filter.name };
    }

    if (filter?.isActive !== undefined) {
      where.isActive = filter.isActive;
    }

    const [organizations, total] = await this.prisma.$transaction([
      this.prisma.organization.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
      }),
      this.prisma.organization.count({ where }),
    ]);

    return [organizations.map((org) => this.toDomain(org)), total];
  }

  async create(organization: Organization): Promise<void> {
    this.logger.log(
      `Creating organization - id: ${organization.id}, code: ${organization.code}, name: ${organization.name}`,
    );

    try {
      await this.prisma.organization.create({
        data: {
          id: organization.id,
          code: organization.code,
          name: organization.name,
          email: organization.email,
          address: organization.address,
          phone: organization.phone,
          logo: organization.logo,
          siteName: organization.siteName,
          description: organization.description,
          imageUrl: organization.imageUrl,
          isActive: organization.isActive,
          createdAt: organization.createdAt || new Date(),
          updatedAt: organization.updatedAt || new Date(),
        },
      });
      this.logger.log(`Organization created successfully - id: ${organization.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create organization - id: ${organization.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(organization: Organization): Promise<void> {
    this.logger.debug(`Updating organization - id: ${organization.id}, name: ${organization.name}`);

    try {
      await this.prisma.organization.update({
        where: { id: organization.id },
        data: {
          code: organization.code,
          name: organization.name,
          email: organization.email,
          address: organization.address,
          phone: organization.phone,
          logo: organization.logo,
          siteName: organization.siteName,
          description: organization.description,
          imageUrl: organization.imageUrl,
          isActive: organization.isActive,
          updatedAt: organization.updatedAt || new Date(),
        },
      });
      this.logger.debug(`Organization updated successfully - id: ${organization.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update organization - id: ${organization.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting organization - id: ${id}`);

    try {
      await this.prisma.organization.delete({
        where: { id },
      });
      this.logger.log(`Organization deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete organization - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toDomain(prismaOrg: {
    id: string;
    code: string;
    name: string;
    email?: string | null;
    address?: string | null;
    phone?: string | null;
    isActive: boolean;
    logo?: string | null;
    siteName?: string | null;
    description?: string | null;
    imageUrl?: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): Organization {
    return Organization.reconstitute({
      id: prismaOrg.id,
      code: prismaOrg.code,
      name: prismaOrg.name,
      email: prismaOrg.email,
      address: prismaOrg.address,
      phone: prismaOrg.phone,
      isActive: prismaOrg.isActive,
      logo: prismaOrg.logo,
      siteName: prismaOrg.siteName,
      description: prismaOrg.description,
      imageUrl: prismaOrg.imageUrl,
      createdAt: prismaOrg.createdAt,
      updatedAt: prismaOrg.updatedAt,
    });
  }
}
