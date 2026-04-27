import { Inject, Injectable, ConflictException, ForbiddenException } from '@nestjs/common';
import { CategoryRepository, CATEGORY_REPOSITORY } from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { CreateCategoryDto } from './dto/category.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(dto: CreateCategoryDto, user: UserContext): Promise<Category> {
    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // storeIdが指定されていない、またはstoreIdsに含まれていない場合はエラー
    if (!dto.storeId || storeIds.length === 0 || !storeIds.includes(dto.storeId)) {
      throw new ForbiddenException('You do not have access to this store');
    }

    // Check if category with same name already exists in this organization and store
    const existing = await this.categoryRepository.findByNameAndOrganizationIdAndStoreId(
      dto.name,
      user.organizationId,
      dto.storeId,
    );

    if (existing) {
      throw new ConflictException('Category with this name already exists');
    }

    const category = Category.create({
      name: dto.name,
      organizationId: user.organizationId,
      storeId: dto.storeId,
      rank: dto.rank ?? 0,
      validStartAt:
        dto.validStartAt && dto.validStartAt.trim() !== '' ? new Date(dto.validStartAt) : null,
      validEndAt: dto.validEndAt && dto.validEndAt.trim() !== '' ? new Date(dto.validEndAt) : null,
      isActive: dto.isActive ?? true,
    });

    await this.categoryRepository.create(category);

    return category;
  }
}
