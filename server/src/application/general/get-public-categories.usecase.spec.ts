import { Test, TestingModule } from '@nestjs/testing';
import {
  GetPublicCategoriesUseCase,
  GetPublicCategoryUseCase,
} from './get-public-categories.usecase';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { Category } from '../../domain/category/category.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';

describe('GetPublicCategoriesUseCase', () => {
  let useCase: GetPublicCategoriesUseCase;
  let repository: jest.Mocked<CategoryRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';

  beforeEach(async () => {
    const mockRepository: Partial<CategoryRepository> = {
      findAllByOrganizationId: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCategoriesUseCase,
        { provide: CATEGORY_REPOSITORY, useValue: mockRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicCategoriesUseCase>(GetPublicCategoriesUseCase);
    repository = module.get(CATEGORY_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  it('should return only published categories', async () => {
    const publishedCategory = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[publishedCategory], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, {
      orderBy: { rank: 'asc' },
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('cat-1');
    expect(result[0].name).toBe('カテゴリ');
  });

  it('should filter out inactive categories', async () => {
    const inactiveCategory = Category.reconstitute({
      id: 'cat-2',
      name: '非公開カテゴリ',
      organizationId: mockOrganizationId,
      storeId: mockStoreId,
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[inactiveCategory], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should return empty array when no published categories', async () => {
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should filter out categories with validStartAt in the future', async () => {
    const futureCategory = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days in future
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[futureCategory], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should filter out categories with validEndAt in the past', async () => {
    const pastCategory = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days in past
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[pastCategory], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should filter out categories with different storeId', async () => {
    const otherStoreCategory = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-2',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[otherStoreCategory], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should include categories with null validStartAt', async () => {
    const categoryWithNullValidFrom = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: null,
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[categoryWithNullValidFrom], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('cat-1');
  });

  it('should include categories with null validEndAt', async () => {
    const categoryWithNullValidTo = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[categoryWithNullValidTo], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('cat-1');
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', 'store-code')).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findByCode.mockResolvedValue(inactiveOrganization);

    await expect(useCase.execute('org-code', 'store-code')).rejects.toThrow(ForbiddenException);
  });

  it('should throw NotFoundException when store not found', async () => {
    storeRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('org-code', 'non-existent')).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeRepository.findByCode.mockResolvedValue(inactiveStore);

    await expect(useCase.execute('org-code', 'store-code')).rejects.toThrow(NotFoundException);
  });
});

describe('GetPublicCategoryUseCase', () => {
  let useCase: GetPublicCategoryUseCase;
  let repository: jest.Mocked<CategoryRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';

  beforeEach(async () => {
    const mockRepository: Partial<CategoryRepository> = {
      findById: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCategoryUseCase,
        { provide: CATEGORY_REPOSITORY, useValue: mockRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicCategoryUseCase>(GetPublicCategoryUseCase);
    repository = module.get(CATEGORY_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  it('should return a published category', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    const result = await useCase.execute(category.id, 'org-code', 'store-code');

    expect(result.id).toBe(category.id);
    expect(result.name).toBe('カテゴリ');
  });

  it('should throw NotFoundException when category not found', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', 'org-code', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when category belongs to different organization', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: 'other-org',
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(category.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when category is not published', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(category.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when validStartAt is in the future', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(category.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when validEndAt is in the past', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(category.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when category belongs to different store', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-2',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    await expect(useCase.execute(category.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should return category with null validStartAt', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: null,
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    const result = await useCase.execute(category.id, 'org-code', 'store-code');

    expect(result.id).toBe('cat-1');
    expect(result.name).toBe('カテゴリ');
  });

  it('should return category with null validEndAt', async () => {
    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'カテゴリ',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      rank: 0,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(category);

    const result = await useCase.execute(category.id, 'org-code', 'store-code');

    expect(result.id).toBe('cat-1');
    expect(result.name).toBe('カテゴリ');
  });

  it('should throw NotFoundException when organization not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCategoryUseCase,
        { provide: CATEGORY_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCategoryUseCase>(GetPublicCategoryUseCase);

    await expect(useCaseInstance.execute('cat-1', 'non-existent', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCategoryUseCase,
        { provide: CATEGORY_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCategoryUseCase>(GetPublicCategoryUseCase);

    await expect(useCaseInstance.execute('cat-1', 'org-code', 'store-code')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw NotFoundException when store not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCategoryUseCase,
        { provide: CATEGORY_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCategoryUseCase>(GetPublicCategoryUseCase);

    await expect(useCaseInstance.execute('cat-1', 'org-code', 'non-existent')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCategoryUseCase,
        { provide: CATEGORY_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCategoryUseCase>(GetPublicCategoryUseCase);

    await expect(useCaseInstance.execute('cat-1', 'org-code', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });
});
