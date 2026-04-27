import { Test, TestingModule } from '@nestjs/testing';
import { GetHolidayUseCase } from './get-holiday.usecase';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('GetHolidayUseCase', () => {
  let useCase: GetHolidayUseCase;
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
        GetHolidayUseCase,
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

    useCase = module.get<GetHolidayUseCase>(GetHolidayUseCase);
    repository = module.get(HOLIDAY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should get a holiday by id', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);

    const result = await useCase.execute(holidayId, user);

    expect(repository.findById).toHaveBeenCalledWith(holidayId);
    expect(result).toBeDefined();
    expect(result.name).toBe('元日');
    expect(result.organizationId).toBe(user.organizationId);
  });

  it('should throw NotFoundException when holiday not found', async () => {
    const holidayId = 'non-existent-id';
    const user = createUserContext('org-123', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(holidayId, user)).rejects.toThrow(NotFoundException);
    expect(repository.findById).toHaveBeenCalledWith(holidayId);
  });

  it('should throw ForbiddenException when holiday belongs to different organization', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-1']);
    const differentOrganizationId = 'org-456';
    const date = new Date('2024-01-01');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: differentOrganizationId,
      storeId: 'store-1',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);

    await expect(useCase.execute(holidayId, user)).rejects.toThrow(ForbiddenException);
    expect(repository.findById).toHaveBeenCalledWith(holidayId);
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', []);
    const date = new Date('2024-01-01');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(holiday);

    await expect(useCase.execute(holidayId, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(holidayId, user)).rejects.toThrow('Holiday not found');
  });

  it('should throw NotFoundException when holiday storeId is not in storeIds', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-2']);
    const date = new Date('2024-01-01');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findById.mockResolvedValue(holiday);

    await expect(useCase.execute(holidayId, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(holidayId, user)).rejects.toThrow('Holiday not found');
  });
});
