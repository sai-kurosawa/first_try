import { Injectable, Logger } from '@nestjs/common';
import { CategoryRepository, CategoryFilter } from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { PrismaService } from './prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class CategoryRepositoryImpl implements CategoryRepository {
  private readonly logger = new Logger(CategoryRepositoryImpl.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(category: Category): Promise<void> {
    this.logger.log(
      `Creating category - id: ${category.id}, name: ${category.name}, storeId: ${category.storeId}, organizationId: ${category.organizationId}`,
    );

    try {
      await this.prisma.category.create({
        data: {
          id: category.id,
          name: category.name,
          organizationId: category.organizationId,
          storeId: category.storeId,
          rank: category.rank,
          validStartAt: category.validStartAt,
          validEndAt: category.validEndAt,
          isActive: category.isActive,
          createdAt: category.createdAt,
          updatedAt: category.updatedAt,
        },
      });
      this.logger.log(`Category created successfully - id: ${category.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create category - id: ${category.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(category: Category): Promise<void> {
    this.logger.debug(`Updating category - id: ${category.id}, name: ${category.name}`);

    try {
      await this.prisma.category.update({
        where: { id: category.id },
        data: {
          name: category.name,
          rank: category.rank,
          validStartAt: category.validStartAt,
          validEndAt: category.validEndAt,
          isActive: category.isActive,
          updatedAt: category.updatedAt,
        },
      });
      this.logger.debug(`Category updated successfully - id: ${category.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update category - id: ${category.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Category | null> {
    this.logger.debug(`Finding category by id: ${id}`);

    try {
      const category = await this.prisma.category.findUnique({
        where: { id },
      });

      if (!category) {
        this.logger.debug(`Category not found - id: ${id}`);
        return null;
      }

      this.logger.debug(`Category found - id: ${id}`);
      return this.toDomain(category);
    } catch (error) {
      this.logger.error(
        `Database error while finding category - id: ${id}`,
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
      filter?: CategoryFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Category[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where: Prisma.CategoryWhereInput = { organizationId };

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

    const [categories, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
      }),
      this.prisma.category.count({ where }),
    ]);

    return [categories.map((category) => this.toDomain(category)), total];
  }

  async findByNameAndOrganizationIdAndStoreId(
    name: string,
    organizationId: string,
    storeId: string,
  ): Promise<Category | null> {
    const category = await this.prisma.category.findFirst({
      where: {
        name: name,
        organizationId: organizationId,
        storeId: storeId,
      },
    });

    return category ? this.toDomain(category) : null;
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting category - id: ${id}`);

    try {
      await this.prisma.category.delete({
        where: { id },
      });
      this.logger.log(`Category deleted successfully - id: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete category - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toDomain(prismaCategory: {
    id: string;
    name: string;
    organizationId: string;
    storeId: string;
    rank: number;
    validStartAt?: Date | null;
    validEndAt?: Date | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): Category {
    return Category.reconstitute({
      id: prismaCategory.id,
      name: prismaCategory.name,
      organizationId: prismaCategory.organizationId,
      storeId: prismaCategory.storeId,
      rank: prismaCategory.rank,
      validStartAt: prismaCategory.validStartAt,
      validEndAt: prismaCategory.validEndAt,
      isActive: prismaCategory.isActive,
      createdAt: prismaCategory.createdAt,
      updatedAt: prismaCategory.updatedAt,
    });
  }
}
