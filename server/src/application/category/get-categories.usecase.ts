import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
  CategoryRepository,
  CATEGORY_REPOSITORY,
  CategoryFilter,
} from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    user: UserContext,
    paginationParams?: {
      skip?: number;
      take?: number;
      filter?: CategoryFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: Category[]; total: number }> {
    // ユーザーがアクセス可能な店舗IDを取得
    const effectiveStoreIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // storeIdの検証: ユーザーがアクセス可能なstoreIdか確認
    const filterStoreId = paginationParams?.filter?.storeId;
    if (
      filterStoreId &&
      (effectiveStoreIds.length === 0 || !effectiveStoreIds.includes(filterStoreId))
    ) {
      throw new ForbiddenException('Store not accessible');
    }

    const [items, total] = await this.categoryRepository.findAllByOrganizationId(
      user.organizationId,
      {
        ...paginationParams,
      },
    );
    return { items, total };
  }
}
