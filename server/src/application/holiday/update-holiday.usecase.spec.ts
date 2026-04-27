import { Test, TestingModule } from '@nestjs/testing';
import { UpdateHolidayUseCase } from './update-holiday.usecase';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('UpdateHolidayUseCase', () => {
  let useCase: UpdateHolidayUseCase;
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
        UpdateHolidayUseCase,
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

    useCase = module.get<UpdateHolidayUseCase>(UpdateHolidayUseCase);
    repository = module.get(HOLIDAY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should update a holiday', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const dto = { name: '元旦' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(holidayId, dto, user);

    expect(repository.findById).toHaveBeenCalledWith(holidayId);
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('元旦');
  });

  it('should update holiday date', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const newDate = new Date('2024-12-31');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const dto = { date: newDate.toISOString() };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);
    repository.findByDateAndOrganizationIdAndStoreId.mockResolvedValue(null);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(holidayId, dto, user);

    expect(result.date).toEqual(newDate);
    expect(repository.update).toHaveBeenCalled();
  });

  it('should update both name and date', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const newDate = new Date('2024-12-31');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const dto = { name: '大晦日', date: newDate.toISOString() };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);
    repository.findByDateAndOrganizationIdAndStoreId.mockResolvedValue(null);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(holidayId, dto, user);

    expect(result.name).toBe('大晦日');
    expect(result.date).toEqual(newDate);
  });

  it('should throw NotFoundException when holiday not found', async () => {
    const holidayId = 'non-existent-id';
    const user = createUserContext('org-123', ['store-1']);
    const dto = { name: '元旦' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(holidayId, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.findById).toHaveBeenCalledWith(holidayId);
    expect(repository.update).not.toHaveBeenCalled();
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
    const dto = { name: '元旦' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);

    await expect(useCase.execute(holidayId, dto, user)).rejects.toThrow(ForbiddenException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw ConflictException when another holiday with same date exists', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const newDate = new Date('2024-12-31');
    const holiday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const existingHoliday = Holiday.create({
      name: '大晦日',
      date: newDate,
      organizationId: user.organizationId,
      storeId: 'store-1',
    });

    const dto = { date: newDate.toISOString() };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);
    repository.findByDateAndOrganizationIdAndStoreId.mockResolvedValue(existingHoliday);

    await expect(useCase.execute(holidayId, dto, user)).rejects.toThrow(ConflictException);
    expect(repository.findByDateAndOrganizationIdAndStoreId).toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should allow updating to same date for same holiday', async () => {
    const holidayId = 'holiday-123';
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const holiday = Holiday.reconstitute({
      id: holidayId,
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: 'store-1',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = { date: date.toISOString() };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(holiday);
    repository.findByDateAndOrganizationIdAndStoreId.mockResolvedValue(holiday);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(holidayId, dto, user);

    expect(result.date).toEqual(date);
    expect(repository.update).toHaveBeenCalled();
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
    const dto = { name: '元旦' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(holiday);

    await expect(useCase.execute(holidayId, dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(holidayId, dto, user)).rejects.toThrow('Holiday not found');
    expect(repository.update).not.toHaveBeenCalled();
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
    const dto = { name: '元旦' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findById.mockResolvedValue(holiday);

    await expect(useCase.execute(holidayId, dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(holidayId, dto, user)).rejects.toThrow('Holiday not found');
    expect(repository.update).not.toHaveBeenCalled();
  });
});
