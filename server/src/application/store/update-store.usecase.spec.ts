import { Test, TestingModule } from '@nestjs/testing';
import { UpdateStoreUseCase } from './update-store.usecase';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('UpdateStoreUseCase', () => {
  let useCase: UpdateStoreUseCase;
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
        UpdateStoreUseCase,
        {
          provide: STORE_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<UpdateStoreUseCase>(UpdateStoreUseCase);
    repository = module.get(STORE_REPOSITORY);
  });

  it('should update a store', async () => {
    const existingStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId,
    });
    // Force ID for test
    (existingStore as any)._id = storeId;

    const dto = {
      name: '新本店',
    };

    repository.findById.mockResolvedValue(existingStore);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(storeId, dto, organizationId);

    expect(repository.findById).toHaveBeenCalledWith(storeId);
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.code).toBe(existingStore.code);
  });

  it('should throw NotFoundException when store not found', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(storeId, { name: '新本店' }, organizationId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store belongs to another organization', async () => {
    const existingStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId: 'other-org',
    });
    repository.findById.mockResolvedValue(existingStore);

    await expect(useCase.execute(storeId, { name: '新本店' }, organizationId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ConflictException when updating code to existing one', async () => {
    const existingStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId,
    });
    (existingStore as any)._id = storeId;

    const otherStore = Store.create({
      code: 'ST002',
      name: '支店',
      organizationId,
    });

    repository.findById.mockResolvedValue(existingStore);
    repository.findByCode.mockResolvedValue(otherStore);

    await expect(useCase.execute(storeId, { code: 'ST002' }, organizationId)).rejects.toThrow(
      ConflictException,
    );
  });
});
