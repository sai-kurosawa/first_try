import { Test, TestingModule } from '@nestjs/testing';
import { GetStoresUseCase } from './get-stores.usecase';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';

describe('GetStoresUseCase', () => {
  let useCase: GetStoresUseCase;
  let repository: jest.Mocked<StoreRepository>;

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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetStoresUseCase,
        {
          provide: STORE_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetStoresUseCase>(GetStoresUseCase);
    repository = module.get(STORE_REPOSITORY);
  });

  it('should get all stores for organization', async () => {
    const stores = [
      Store.create({
        code: 'ST001',
        name: '本店',
        organizationId,
      }),
      Store.create({
        code: 'ST002',
        name: '支店',
        organizationId,
      }),
    ];
    repository.findAllByOrganizationId.mockResolvedValue([stores, 2]);

    const result = await useCase.execute(organizationId);

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(organizationId, undefined);
    expect(result.items).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.items[0].code).toBe('ST001');
    expect(result.items[1].code).toBe('ST002');
  });

  it('should return empty result when no stores found', async () => {
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute(organizationId);

    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
  });
});
