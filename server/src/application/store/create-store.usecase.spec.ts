import { Test, TestingModule } from '@nestjs/testing';
import { CreateStoreUseCase } from './create-store.usecase';
import { InitializeStoreDataUseCase } from './initialize-store-data.usecase';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { ConflictException } from '@nestjs/common';

describe('CreateStoreUseCase', () => {
  let useCase: CreateStoreUseCase;
  let repository: jest.Mocked<StoreRepository>;
  let initializeStoreDataUseCase: jest.Mocked<InitializeStoreDataUseCase>;

  const organizationId = 'org-123';

  beforeEach(async () => {
    const mockRepository: jest.Mocked<StoreRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findByCode: jest.fn(),
    };

    const mockInitializeStoreData = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateStoreUseCase,
        {
          provide: STORE_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: InitializeStoreDataUseCase,
          useValue: mockInitializeStoreData,
        },
      ],
    }).compile();

    useCase = module.get<CreateStoreUseCase>(CreateStoreUseCase);
    repository = module.get(STORE_REPOSITORY);
    initializeStoreDataUseCase = module.get(InitializeStoreDataUseCase);
  });

  it('should create a store and initialize default data', async () => {
    const dto = {
      code: 'ST001',
      name: '本店',
      isActive: true,
    };

    repository.findByCode.mockResolvedValue(null);
    repository.create.mockResolvedValue();
    initializeStoreDataUseCase.execute.mockResolvedValue();

    const result = await useCase.execute(dto, organizationId);

    expect(repository.findByCode).toHaveBeenCalledWith(dto.code, organizationId);
    expect(repository.create).toHaveBeenCalled();
    expect(initializeStoreDataUseCase.execute).toHaveBeenCalledWith(result.id, organizationId);
    expect(result.code).toBe(dto.code);
    expect(result.name).toBe(dto.name);
    expect(result.organizationId).toBe(organizationId);
  });

  it('should throw ConflictException when store with same code exists', async () => {
    const dto = {
      code: 'ST001',
      name: '本店',
    };

    const existingStore = Store.create({
      code: dto.code,
      name: '既存店',
      organizationId,
    });

    repository.findByCode.mockResolvedValue(existingStore);

    await expect(useCase.execute(dto, organizationId)).rejects.toThrow(ConflictException);
    expect(repository.findByCode).toHaveBeenCalledWith(dto.code, organizationId);
    expect(repository.create).not.toHaveBeenCalled();
    expect(initializeStoreDataUseCase.execute).not.toHaveBeenCalled();
  });

  it('should succeed even when default data initialization fails', async () => {
    const dto = {
      code: 'ST001',
      name: '本店',
      isActive: true,
    };

    repository.findByCode.mockResolvedValue(null);
    repository.create.mockResolvedValue();
    initializeStoreDataUseCase.execute.mockRejectedValue(new Error('Initialization failed'));

    const result = await useCase.execute(dto, organizationId);

    expect(result.code).toBe(dto.code);
    expect(result.name).toBe(dto.name);
    expect(repository.create).toHaveBeenCalled();
  });

  it('should handle non-Error initialization failure', async () => {
    const dto = {
      code: 'ST001',
      name: '本店',
      isActive: true,
    };

    repository.findByCode.mockResolvedValue(null);
    repository.create.mockResolvedValue();
    initializeStoreDataUseCase.execute.mockRejectedValue('string error');

    const result = await useCase.execute(dto, organizationId);

    expect(result.code).toBe(dto.code);
    expect(result.name).toBe(dto.name);
    expect(repository.create).toHaveBeenCalled();
  });
});
