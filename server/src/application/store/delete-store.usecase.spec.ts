import { Test, TestingModule } from '@nestjs/testing';
import { DeleteStoreUseCase } from './delete-store.usecase';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException } from '@nestjs/common';

describe('DeleteStoreUseCase', () => {
  let useCase: DeleteStoreUseCase;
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
        DeleteStoreUseCase,
        {
          provide: STORE_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<DeleteStoreUseCase>(DeleteStoreUseCase);
    repository = module.get(STORE_REPOSITORY);
  });

  it('should delete a store', async () => {
    const existingStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId,
    });
    repository.findById.mockResolvedValue(existingStore);
    repository.delete.mockResolvedValue();

    await useCase.execute(storeId, organizationId);

    expect(repository.findById).toHaveBeenCalledWith(storeId);
    expect(repository.delete).toHaveBeenCalledWith(storeId);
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
