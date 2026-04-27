import { Test, TestingModule } from '@nestjs/testing';
import { CreateCategoryUseCase } from './create-category.usecase';
import { CategoryRepository, CATEGORY_REPOSITORY } from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('CreateCategoryUseCase', () => {
  let useCase: CreateCategoryUseCase;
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
        CreateCategoryUseCase,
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

    useCase = module.get<CreateCategoryUseCase>(CreateCategoryUseCase);
    repository = module.get(CATEGORY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should create a category', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const dto = {
      name: 'テストカテゴリ',
      storeId: 'store-1',
      isActive: true,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findByNameAndOrganizationIdAndStoreId.mockResolvedValue(null);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(storeAccessService.getEffectiveStoreIds).toHaveBeenCalledWith(user);
    expect(repository.findByNameAndOrganizationIdAndStoreId).toHaveBeenCalledWith(
      dto.name,
      user.organizationId,
      dto.storeId,
    );
    expect(repository.create).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.organizationId).toBe(user.organizationId);
    expect(result.storeId).toBe(dto.storeId);
    expect(result.isActive).toBe(true);
  });

  it('should create a category with validStartAt and validEndAt', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const validStartAt = '2024-01-01';
    const validEndAt = '2024-12-31';
    const dto = {
      name: 'テストカテゴリ',
      storeId: 'store-1',
      validStartAt,
      validEndAt,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findByNameAndOrganizationIdAndStoreId.mockResolvedValue(null);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(result.validStartAt).toEqual(new Date(validStartAt));
    expect(result.validEndAt).toEqual(new Date(validEndAt));
  });

  it('should throw ConflictException when category with same name exists', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const dto = {
      name: 'テストカテゴリ',
      storeId: 'store-1',
    };

    const existingCategory = Category.create({
      name: dto.name,
      organizationId: user.organizationId,
      storeId: dto.storeId,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findByNameAndOrganizationIdAndStoreId.mockResolvedValue(existingCategory);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ConflictException);
    expect(repository.findByNameAndOrganizationIdAndStoreId).toHaveBeenCalledWith(
      dto.name,
      user.organizationId,
      dto.storeId,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should default isActive to true when not provided', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const dto = {
      name: 'テストカテゴリ',
      storeId: 'store-1',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findByNameAndOrganizationIdAndStoreId.mockResolvedValue(null);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(result.isActive).toBe(true);
  });

  it('should throw ForbiddenException when storeId is not provided', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const dto = {
      name: 'テストカテゴリ',
      storeId: undefined as any,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ForbiddenException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      'You do not have access to this store',
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when storeIds is empty', async () => {
    const user = createUserContext('org-123', []);
    const dto = {
      name: 'テストカテゴリ',
      storeId: 'store-1',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ForbiddenException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      'You do not have access to this store',
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when storeId is not in storeIds', async () => {
    const user = createUserContext('org-123', ['store-2']);
    const dto = {
      name: 'テストカテゴリ',
      storeId: 'store-1',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ForbiddenException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      'You do not have access to this store',
    );
    expect(repository.create).not.toHaveBeenCalled();
  });
});
