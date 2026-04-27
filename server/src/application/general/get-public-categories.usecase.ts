import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { Category } from '../../domain/category/category.entity';
import { PublicCategoryResponseDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';

@Injectable()
export class GetPublicCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(organizationCode: string, storeCode: string): Promise<PublicCategoryResponseDto[]> {
    // 組織の検証
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }
    const organizationId = organization.id;

    // 店舗の検証
    const store = await this.storeRepository.findByCode(storeCode, organizationId);
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    if (!store.isActive) {
      throw new NotFoundException('Store not found');
    }
    const storeId = store.id;
    const [categories] = await this.categoryRepository.findAllByOrganizationId(organizationId, {
      orderBy: { rank: 'asc' },
    });

    // Filter by isActive, valid dates, and storeId
    const now = new Date();
    const publishedCategories = categories.filter((category) => {
      if (category.storeId !== storeId) {
        return false;
      }
      if (!category.isActive) {
        return false;
      }
      if (category.validStartAt && category.validStartAt > now) {
        return false;
      }
      if (category.validEndAt && category.validEndAt < now) {
        return false;
      }
      return true;
    });

    // rank順にソート（同じrankの場合はcreatedAt順）
    publishedCategories.sort((a, b) => {
      if (a.rank !== b.rank) {
        return a.rank - b.rank;
      }
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

    return publishedCategories.map(this.toDto);
  }

  private toDto(category: Category): PublicCategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      storeId: category.storeId,
      rank: category.rank,
      validStartAt: category.validStartAt ?? undefined,
      validEndAt: category.validEndAt ?? undefined,
      isActive: category.isActive,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}

@Injectable()
export class GetPublicCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    id: string,
    organizationCode: string,
    storeCode: string,
  ): Promise<PublicCategoryResponseDto> {
    // 組織の検証
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }
    const organizationId = organization.id;

    // 店舗の検証
    const store = await this.storeRepository.findByCode(storeCode, organizationId);
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    if (!store.isActive) {
      throw new NotFoundException('Store not found');
    }
    const storeId = store.id;
    const category = await this.categoryRepository.findById(id);
    if (!category || category.organizationId !== organizationId) {
      throw new NotFoundException('Category not found');
    }

    if (category.storeId !== storeId) {
      throw new NotFoundException('Category not found');
    }

    if (!category.isActive) {
      throw new NotFoundException('Category not found (not active)');
    }

    const now = new Date();
    if (category.validStartAt && category.validStartAt > now) {
      throw new NotFoundException('Category not found (not started)');
    }
    if (category.validEndAt && category.validEndAt < now) {
      throw new NotFoundException('Category not found (ended)');
    }

    return {
      id: category.id,
      name: category.name,
      storeId: category.storeId,
      rank: category.rank,
      validStartAt: category.validStartAt ?? undefined,
      validEndAt: category.validEndAt ?? undefined,
      isActive: category.isActive,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}
