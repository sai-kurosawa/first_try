import { Test, TestingModule } from '@nestjs/testing';
import { UpdateStoreInfoUseCase } from './update-store-info.usecase';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException } from '@nestjs/common';

describe('UpdateStoreInfoUseCase', () => {
  let useCase: UpdateStoreInfoUseCase;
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
        UpdateStoreInfoUseCase,
        {
          provide: STORE_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<UpdateStoreInfoUseCase>(UpdateStoreInfoUseCase);
    repository = module.get(STORE_REPOSITORY);
  });

  it('should update store info (excluding code and isActive)', async () => {
    const existingStore = Store.create({
      code: 'ST001',
      name: '本店',
      organizationId,
    });
    (existingStore as any)._id = storeId;

    const dto = {
      name: '新本店',
      address: '新住所',
      phone: '03-9999-0000',
    };

    repository.findById.mockResolvedValue(existingStore);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(storeId, dto, organizationId);

    expect(repository.findById).toHaveBeenCalledWith(storeId);
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.code).toBe('ST001');
    expect(result.id).toBe(storeId);
    expect(result.organizationId).toBe(organizationId);
  });

  it('should throw NotFoundException when store not found', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(storeId, { name: '新本店' }, organizationId)).rejects.toThrow(
      NotFoundException,
    );
    await expect(useCase.execute(storeId, { name: '新本店' }, organizationId)).rejects.toThrow(
      'Store not found',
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
    await expect(useCase.execute(storeId, { name: '新本店' }, organizationId)).rejects.toThrow(
      'Store not found',
    );
  });

  it('should return StoreResponseDto with all fields from updated store', async () => {
    const now = new Date();
    const existingStore = Store.reconstitute({
      id: storeId,
      code: 'ST001',
      name: '本店',
      organizationId,
      email: 'old@example.com',
      postalCode: '100-0001',
      prefecture: '東京都',
      address: '千代田区',
      phone: '03-1234-5678',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    const dto = {
      name: '更新後の店舗名',
      email: ['new@example.com'],
    };

    repository.findById.mockResolvedValue(existingStore);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(storeId, dto, organizationId);

    expect(result.id).toBe(storeId);
    expect(result.code).toBe('ST001');
    expect(result.name).toBe(dto.name);
    expect(result.email).toEqual(dto.email);
    expect(result.organizationId).toBe(organizationId);
    expect(result.postalCode).toBe('100-0001');
    expect(result.prefecture).toBe('東京都');
    expect(result.address).toBe('千代田区');
    expect(result.phone).toBe('03-1234-5678');
    expect(result.isActive).toBe(true);
    expect(result.createdAt).toEqual(now);
    expect(result.updatedAt).toBeDefined();
  });
});
