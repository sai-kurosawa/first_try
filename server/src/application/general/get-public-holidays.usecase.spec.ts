import { Test, TestingModule } from '@nestjs/testing';
import { GetPublicHolidaysUseCase } from './get-public-holidays.usecase';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import { Holiday } from '../../domain/holiday/holiday.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';

describe('GetPublicHolidaysUseCase', () => {
  let useCase: GetPublicHolidaysUseCase;
  let repository: jest.Mocked<HolidayRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';

  beforeEach(async () => {
    const mockRepository: Partial<HolidayRepository> = {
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
        GetPublicHolidaysUseCase,
        { provide: HOLIDAY_REPOSITORY, useValue: mockRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicHolidaysUseCase>(GetPublicHolidaysUseCase);
    repository = module.get(HOLIDAY_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  it('should return holidays for active organization and store', async () => {
    const date1 = new Date('2024-01-01');
    const date2 = new Date('2024-12-31');
    const holidays = [
      Holiday.reconstitute({
        id: 'holiday-1',
        name: '元日',
        date: date1,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      Holiday.reconstitute({
        id: 'holiday-2',
        name: '大晦日',
        date: date2,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];

    repository.findAllByOrganizationId.mockResolvedValue([holidays, 2]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(organizationRepository.findByCode).toHaveBeenCalledWith('org-code');
    expect(storeRepository.findByCode).toHaveBeenCalledWith('store-code', mockOrganizationId);
    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, {
      filter: { storeId: mockStoreId },
      orderBy: { date: 'asc' },
    });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('holiday-1');
    expect(result[0].name).toBe('元日');
    expect(result[0].date).toEqual(date1);
    expect(result[1].id).toBe('holiday-2');
    expect(result[1].name).toBe('大晦日');
    expect(result[1].date).toEqual(date2);
  });

  it('should return empty array when no holidays exist', async () => {
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('non-existent-org', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
    await expect(useCase.execute('non-existent-org', 'store-code')).rejects.toThrow(
      'Organization not found',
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

    organizationRepository.findByCode.mockResolvedValue(inactiveOrganization);

    await expect(useCase.execute('org-code', 'store-code')).rejects.toThrow(ForbiddenException);
    await expect(useCase.execute('org-code', 'store-code')).rejects.toThrow(
      'Organization is inactive',
    );
  });

  it('should throw NotFoundException when store not found', async () => {
    storeRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('org-code', 'non-existent-store')).rejects.toThrow(
      NotFoundException,
    );
    await expect(useCase.execute('org-code', 'non-existent-store')).rejects.toThrow(
      'Store not found',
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

    storeRepository.findByCode.mockResolvedValue(inactiveStore);

    await expect(useCase.execute('org-code', 'store-code')).rejects.toThrow(NotFoundException);
    await expect(useCase.execute('org-code', 'store-code')).rejects.toThrow('Store not found');
  });

  it('should return holidays sorted by date ascending', async () => {
    const date1 = new Date('2024-12-31');
    const date2 = new Date('2024-01-01');
    const holidays = [
      Holiday.reconstitute({
        id: 'holiday-1',
        name: '大晦日',
        date: date1,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      Holiday.reconstitute({
        id: 'holiday-2',
        name: '元日',
        date: date2,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];

    repository.findAllByOrganizationId.mockResolvedValue([holidays, 2]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, {
      filter: { storeId: mockStoreId },
      orderBy: { date: 'asc' },
    });
    expect(result).toHaveLength(2);
  });
});
