import { Test, TestingModule } from '@nestjs/testing';
import { GetPublicStoresUseCase, GetPublicStoreUseCase } from './get-public-stores.usecase';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';

describe('GetPublicStoresUseCase', () => {
  let useCase: GetPublicStoresUseCase;
  let repository: jest.Mocked<StoreRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  const mockOrganizationId = 'org-123';
  const mockOrganizationCode = 'org-code';

  beforeEach(async () => {
    const mockRepository: Partial<StoreRepository> = {
      findAllByOrganizationId: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicStoresUseCase,
        { provide: STORE_REPOSITORY, useValue: mockRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicStoresUseCase>(GetPublicStoresUseCase);
    repository = module.get(STORE_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should return only active stores', async () => {
    const activeStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId: mockOrganizationId,
      isActive: true,
    });

    repository.findAllByOrganizationId.mockResolvedValue([[activeStore], 1]);

    const result = await useCase.execute(mockOrganizationCode, activeStore.id);

    expect(organizationRepository.findByCode).toHaveBeenCalledWith(mockOrganizationCode);
    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, {
      filter: { isActive: true },
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(activeStore.id);
    expect(result[0].name).toBe('本店');
  });

  it('should return empty array when store not found', async () => {
    const activeStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId: mockOrganizationId,
      isActive: true,
    });

    repository.findAllByOrganizationId.mockResolvedValue([[activeStore], 1]);

    const result = await useCase.execute(mockOrganizationCode, 'non-existent-store');

    expect(result).toHaveLength(0);
  });

  it('should return all active stores when storeId is not provided', async () => {
    const activeStore1 = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId: mockOrganizationId,
      isActive: true,
    });

    const activeStore2 = Store.create({
      code: 'ST002',
      name: '支店',
      organizationId: mockOrganizationId,
      isActive: true,
    });

    repository.findAllByOrganizationId.mockResolvedValue([[activeStore1, activeStore2], 2]);

    const result = await useCase.execute(mockOrganizationCode);

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, {
      filter: { isActive: true },
    });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(activeStore1.id);
    expect(result[1].id).toBe(activeStore2.id);
  });
});

describe('GetPublicStoreUseCase', () => {
  let useCase: GetPublicStoreUseCase;
  let repository: jest.Mocked<StoreRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  const mockOrganizationId = 'org-123';
  const mockOrganizationCode = 'org-code';
  const mockStoreCode = 'store-code';

  beforeEach(async () => {
    const mockRepository: Partial<StoreRepository> = {
      findById: jest.fn(),
      findByCode: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicStoreUseCase,
        { provide: STORE_REPOSITORY, useValue: mockRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicStoreUseCase>(GetPublicStoreUseCase);
    repository = module.get(STORE_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should return a public store', async () => {
    const store = Store.create({
      code: mockStoreCode,
      name: '本店',
      organizationId: mockOrganizationId,
      isActive: true,
    });

    repository.findByCode.mockResolvedValue(store);
    repository.findById.mockResolvedValue(store);

    const result = await useCase.execute(store.id, mockOrganizationCode, mockStoreCode);

    expect(organizationRepository.findByCode).toHaveBeenCalledWith(mockOrganizationCode);
    expect(repository.findByCode).toHaveBeenCalledWith(mockStoreCode, mockOrganizationId);
    expect(repository.findById).toHaveBeenCalledWith(store.id);
    expect(result.id).toBe(store.id);
    expect(result.name).toBe('本店');
    expect(result.code).toBe(mockStoreCode);
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('store-id', 'non-existent', mockStoreCode)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrg = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    organizationRepository.findByCode.mockResolvedValue(inactiveOrg);

    await expect(useCase.execute('store-id', mockOrganizationCode, mockStoreCode)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw NotFoundException when store not found by code', async () => {
    repository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('store-id', mockOrganizationCode, 'non-existent')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store is not active', async () => {
    const inactiveStore = Store.create({
      code: mockStoreCode,
      name: '本店',
      organizationId: mockOrganizationId,
      isActive: false,
    });

    repository.findByCode.mockResolvedValue(inactiveStore);

    await expect(useCase.execute('store-id', mockOrganizationCode, mockStoreCode)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store not found by id', async () => {
    const store = Store.create({
      code: mockStoreCode,
      name: '本店',
      organizationId: mockOrganizationId,
      isActive: true,
    });

    repository.findByCode.mockResolvedValue(store);
    repository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('non-existent', mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });
});
