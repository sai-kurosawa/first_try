import { Test, TestingModule } from '@nestjs/testing';
import { GetStoreUseCase } from './get-store.usecase';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException } from '@nestjs/common';

describe('GetStoreUseCase', () => {
  let useCase: GetStoreUseCase;
  let repository: jest.Mocked<StoreRepository>;

  const organizationId = 'org-123';
  const storeId = 'store-123';

  beforeEach(async () => {
    const mockRepository: jest.Mocked<StoreRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findByCode: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetStoreUseCase,
        {
          provide: STORE_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetStoreUseCase>(GetStoreUseCase);
    repository = module.get(STORE_REPOSITORY);
  });

  it('should get a store', async () => {
    const existingStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId,
    });
    repository.findById.mockResolvedValue(existingStore);

    const result = await useCase.execute(storeId, organizationId);

    expect(repository.findById).toHaveBeenCalledWith(storeId);
    expect(result.code).toBe('ST001');
    expect(result.name).toBe('本店');
  });

  it('should throw NotFoundException when store not found', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(storeId, organizationId)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when store belongs to another organization', async () => {
    const existingStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId: 'other-org',
    });
    repository.findById.mockResolvedValue(existingStore);

    await expect(useCase.execute(storeId, organizationId)).rejects.toThrow(NotFoundException);
  });
});
