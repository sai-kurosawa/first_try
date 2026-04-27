import { Test, TestingModule } from '@nestjs/testing';
import { UpdateCategoryUseCase } from './update-category.usecase';
import { CategoryRepository, CATEGORY_REPOSITORY } from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('UpdateCategoryUseCase', () => {
  let useCase: UpdateCategoryUseCase;
  let repository: jest.Mocked<CategoryRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = ['store-1'],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockRepository: jest.Mocked<CategoryRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findByNameAndOrganizationIdAndStoreId: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateCategoryUseCase,
        {
          provide: CATEGORY_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<UpdateCategoryUseCase>(UpdateCategoryUseCase);
    repository = module.get(CATEGORY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should update a category', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const category = Category.create({
      name: 'オリジナル',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const dto = { name: 'アップデート' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(categoryId, dto, user);

    expect(repository.findById).toHaveBeenCalledWith(categoryId);
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('アップデート');
  });

  it('should update category with validStartAt and validEndAt', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const validStartAt = '2024-01-01';
    const validEndAt = '2024-12-31';
    const dto = {
      validStartAt,
      validEndAt,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(categoryId, dto, user);

    expect(result.validStartAt).toEqual(new Date(validStartAt));
    expect(result.validEndAt).toEqual(new Date(validEndAt));
  });

  it('should update category with null validStartAt and validEndAt', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
      validStartAt: new Date('2024-01-01'),
      validEndAt: new Date('2024-12-31'),
    });

    const dto = {
      validStartAt: null,
      validEndAt: null,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(categoryId, dto, user);

    expect(result.validStartAt).toBeNull();
    expect(result.validEndAt).toBeNull();
  });

  it('should update isActive', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
      isActive: true,
    });

    const dto = { isActive: false };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(categoryId, dto, user);

    expect(result.isActive).toBe(false);
  });

  it('should throw NotFoundException when category not found', async () => {
    const categoryId = 'non-existent-id';
    const user = createUserContext('org-123', ['store-1']);
    const dto = { name: 'アップデート' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(categoryId, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.findById).toHaveBeenCalledWith(categoryId);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when category belongs to different organization', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const differentOrganizationId = 'org-456';
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: differentOrganizationId,
      storeId: 'store-1',
    });
    const dto = { name: 'アップデート' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(categoryId, dto, user)).rejects.toThrow(ForbiddenException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw ConflictException when another category with same name exists', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const category = Category.create({
      name: 'オリジナル',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const existingCategory = Category.create({
      name: 'キゾンカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const dto = { name: 'キゾンカテゴリ' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);
    repository.findByNameAndOrganizationIdAndStoreId.mockResolvedValue(existingCategory);

    await expect(useCase.execute(categoryId, dto, user)).rejects.toThrow(ConflictException);
    expect(repository.findByNameAndOrganizationIdAndStoreId).toHaveBeenCalledWith(
      dto.name,
      user.organizationId,
      category.storeId,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should allow updating to same name for same category', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const category = Category.reconstitute({
      id: categoryId,
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = { name: 'テストカテゴリ' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);
    repository.findByNameAndOrganizationIdAndStoreId.mockResolvedValue(category);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(categoryId, dto, user);

    expect(result.name).toBe('テストカテゴリ');
    expect(repository.update).toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', []);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });
    const dto = { name: 'アップデート' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(categoryId, dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(categoryId, dto, user)).rejects.toThrow('Category not found');
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when category storeId is not in storeIds', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-2']);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });
    const dto = { name: 'アップデート' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(categoryId, dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(categoryId, dto, user)).rejects.toThrow('Category not found');
    expect(repository.update).not.toHaveBeenCalled();
  });
});
