import { Test, TestingModule } from '@nestjs/testing';
import { DeleteCategoryUseCase } from './delete-category.usecase';
import { CategoryRepository, CATEGORY_REPOSITORY } from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('DeleteCategoryUseCase', () => {
  let useCase: DeleteCategoryUseCase;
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
        DeleteCategoryUseCase,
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

    useCase = module.get<DeleteCategoryUseCase>(DeleteCategoryUseCase);
    repository = module.get(CATEGORY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should delete a category', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-1']);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);
    repository.delete.mockResolvedValue(undefined);

    await useCase.execute(categoryId, user);

    expect(repository.findById).toHaveBeenCalledWith(categoryId);
    expect(repository.delete).toHaveBeenCalledWith(categoryId);
  });

  it('should throw NotFoundException when category not found', async () => {
    const categoryId = 'non-existent-id';
    const user = createUserContext('org-123', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(categoryId, user)).rejects.toThrow(NotFoundException);
    expect(repository.findById).toHaveBeenCalledWith(categoryId);
    expect(repository.delete).not.toHaveBeenCalled();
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

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(categoryId, user)).rejects.toThrow(ForbiddenException);
    expect(repository.findById).toHaveBeenCalledWith(categoryId);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', []);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(categoryId, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(categoryId, user)).rejects.toThrow('Category not found');
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when category storeId is not in storeIds', async () => {
    const categoryId = 'category-123';
    const user = createUserContext('org-123', ['store-2']);
    const category = Category.create({
      name: 'テストカテゴリ',
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(categoryId, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(categoryId, user)).rejects.toThrow('Category not found');
    expect(repository.delete).not.toHaveBeenCalled();
  });
});
