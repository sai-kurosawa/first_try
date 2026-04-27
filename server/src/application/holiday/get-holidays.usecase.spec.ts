import { Test, TestingModule } from '@nestjs/testing';
import { GetHolidaysUseCase } from './get-holidays.usecase';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { ForbiddenException } from '@nestjs/common';

describe('GetHolidaysUseCase', () => {
  let useCase: GetHolidaysUseCase;
  let repository: jest.Mocked<HolidayRepository>;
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
    const mockRepository: jest.Mocked<HolidayRepository> = {
      create: jest.fn(),
      createMany: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findByDateAndOrganizationIdAndStoreId: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetHolidaysUseCase,
        {
          provide: HOLIDAY_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<GetHolidaysUseCase>(GetHolidaysUseCase);
    repository = module.get(HOLIDAY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should get all holidays for an organization', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const date1 = new Date('2024-01-01');
    const date2 = new Date('2024-12-31');
    const holidays = [
      Holiday.create({
        name: '元日',
        date: date1,
        organizationId: user.organizationId,
        storeId: 'store-1',
      }),
      Holiday.create({
        name: '大晦日',
        date: date2,
        organizationId: user.organizationId,
        storeId: 'store-1',
      }),
    ];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([holidays, 2]);

    const result = await useCase.execute(user);

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(user.organizationId, {});
    expect(result.items).toHaveLength(2);
    expect(result.items[0].name).toBe('元日');
    expect(result.items[1].name).toBe('大晦日');
    expect(result.total).toBe(2);
  });

  it('should return empty array when no holidays exist', async () => {
    const user = createUserContext('org-123', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute(user);

    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
  });

  it('should filter by storeId when storeId is provided', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const holidays = [
      Holiday.create({
        name: '元日',
        date,
        organizationId: user.organizationId,
        storeId: 'store-1',
      }),
    ];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([holidays, 1]);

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

  it('should support pagination', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const holidays = [
      Holiday.create({
        name: '元日',
        date,
        organizationId: user.organizationId,
        storeId: 'store-1',
      }),
    ];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([holidays, 10]);

    const result = await useCase.execute(user, {
      skip: 0,
      take: 10,
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      user.organizationId,
      expect.objectContaining({
        skip: 0,
        take: 10,
      }),
    );
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(10);
  });

  it('should support date filtering', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-12-31');
    const holidays: Holiday[] = [];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([holidays, 0]);

    const result = await useCase.execute(user, {
      filter: { startDate, endDate },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      user.organizationId,
      expect.objectContaining({
        filter: expect.objectContaining({
          startDate,
          endDate,
        }),
      }),
    );
    expect(result.items).toEqual([]);
  });
});
