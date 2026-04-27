import {
  Inject,
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { CategoryRepository, CATEGORY_REPOSITORY } from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { UpdateCategoryDto } from './dto/category.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, dto: UpdateCategoryDto, user: UserContext): Promise<Category> {
    const category = await this.categoryRepository.findById(id);

    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    if (category.organizationId !== user.organizationId) {
      throw new ForbiddenException('You do not have access to this category');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外のカテゴリーにはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(category.storeId)) {
      throw new NotFoundException('Category not found');
    }

    // Check if another category with the same name exists (if name is being updated)
    if (dto.name !== undefined) {
      const existing = await this.categoryRepository.findByNameAndOrganizationIdAndStoreId(
        dto.name,
        user.organizationId,
        category.storeId,
      );

      if (existing && existing.id !== id) {
        throw new ConflictException('Category with this name already exists');
      }
    }

    const updateData: {
      name?: string;
      rank?: number;
      validStartAt?: Date | null;
      validEndAt?: Date | null;
      isActive?: boolean;
    } = {};

    if (dto.name !== undefined) {
      updateData.name = dto.name;
    }

    if (dto.rank !== undefined) {
      updateData.rank = dto.rank;
    }

    if (dto.validStartAt !== undefined) {
      updateData.validStartAt =
        dto.validStartAt && dto.validStartAt.trim() !== '' ? new Date(dto.validStartAt) : null;
    }

    if (dto.validEndAt !== undefined) {
      updateData.validEndAt =
        dto.validEndAt && dto.validEndAt.trim() !== '' ? new Date(dto.validEndAt) : null;
    }

    if (dto.isActive !== undefined) {
      updateData.isActive = dto.isActive;
    }

    const updatedCategory = category.update(updateData);

    await this.categoryRepository.update(updatedCategory);

    return updatedCategory;
  }
}
