import { Test, TestingModule } from '@nestjs/testing';
import { GetCategoriesUseCase } from './get-categories.usecase';
import { CategoryRepository, CATEGORY_REPOSITORY } from '@domain/category/category.repository';
import { Category } from '@domain/category/category.entity';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { ForbiddenException } from '@nestjs/common';

describe('GetCategoriesUseCase', () => {
  let useCase: GetCategoriesUseCase;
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
        GetCategoriesUseCase,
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

    useCase = module.get<GetCategoriesUseCase>(GetCategoriesUseCase);
    repository = module.get(CATEGORY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should get all categories for an organization', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const categories = [
      Category.create({
        name: 'カテゴリイチ',
        organizationId: user.organizationId,
        storeId: 'store-1',
      }),
      Category.create({
        name: 'カテゴリニ',
        organizationId: user.organizationId,
        storeId: 'store-1',
      }),
    ];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([categories, 2]);

    const result = await useCase.execute(user);

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(user.organizationId, {});
    expect(result.items).toHaveLength(2);
    expect(result.items[0].name).toBe('カテゴリイチ');
    expect(result.items[1].name).toBe('カテゴリニ');
    expect(result.total).toBe(2);
  });

  it('should return empty array when no categories exist', async () => {
    const user = createUserContext('org-123', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute(user);

    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
  });

  it('should filter by storeId when storeId is provided', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const categories = [
      Category.create({
        name: 'カテゴリイチ',
        organizationId: user.organizationId,
        storeId: 'store-1',
      }),
    ];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([categories, 1]);

    const result = await useCase.execute(user, {
      filter: { storeId: 'store-1' },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      user.organizationId,
      expect.objectContaining({
        filter: expect.objectContaining({
          storeId: 'store-1',
        }),
      }),
    );
    expect(result.items).toHaveLength(1);
  });

  it('should filter by storeId when storeId is provided', async () => {
    const user = createUserContext('org-123', ['store-2']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute(user, {
      filter: { storeId: 'store-2' },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      user.organizationId,
      expect.objectContaining({
        filter: expect.objectContaining({
          storeId: 'store-2',
        }),
      }),
    );
    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
  });

  it('should throw ForbiddenException when filterStoreId is not accessible', async () => {
    const user = createUserContext('org-123', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);

    await expect(
      useCase.execute(user, {
        filter: { storeId: 'store-2' },
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when effectiveStoreIds is empty', async () => {
    const user = createUserContext('org-123', []);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(
      useCase.execute(user, {
        filter: { storeId: 'store-1' },
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
