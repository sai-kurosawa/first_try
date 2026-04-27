import { Test, TestingModule } from '@nestjs/testing';
import { CreateHolidayUseCase } from './create-holiday.usecase';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('CreateHolidayUseCase', () => {
  let useCase: CreateHolidayUseCase;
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
        CreateHolidayUseCase,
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

    useCase = module.get<CreateHolidayUseCase>(CreateHolidayUseCase);
    repository = module.get(HOLIDAY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should create a holiday', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const dto = {
      name: '元日',
      storeId: 'store-1',
      date: date.toISOString(),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findByDateAndOrganizationIdAndStoreId.mockResolvedValue(null);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(storeAccessService.getEffectiveStoreIds).toHaveBeenCalledWith(user);
    expect(repository.findByDateAndOrganizationIdAndStoreId).toHaveBeenCalled();
    expect(repository.create).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.organizationId).toBe(user.organizationId);
    expect(result.storeId).toBe(dto.storeId);
    expect(result.date).toBeInstanceOf(Date);
  });

  it('should throw ConflictException when holiday with same date exists', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const dto = {
      name: '元日',
      storeId: 'store-1',
      date: date.toISOString(),
    };

    const existingHoliday = Holiday.create({
      name: '元日',
      date,
      organizationId: user.organizationId,
      storeId: dto.storeId,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findByDateAndOrganizationIdAndStoreId.mockResolvedValue(existingHoliday);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ConflictException);
    expect(repository.findByDateAndOrganizationIdAndStoreId).toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when storeId is not provided', async () => {
    const user = createUserContext('org-123', ['store-1']);
    const date = new Date('2024-01-01');
    const dto = {
      name: '元日',
      storeId: undefined as any,
      date: date.toISOString(),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ForbiddenException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      'You do not have access to this store',
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when storeIds is empty', async () => {
    const user = createUserContext('org-123', []);
    const date = new Date('2024-01-01');
    const dto = {
      name: '元日',
      storeId: 'store-1',
      date: date.toISOString(),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ForbiddenException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      'You do not have access to this store',
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when storeId is not in storeIds', async () => {
    const user = createUserContext('org-123', ['store-2']);
    const date = new Date('2024-01-01');
    const dto = {
      name: '元日',
      storeId: 'store-1',
      date: date.toISOString(),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ForbiddenException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      'You do not have access to this store',
    );
    expect(repository.create).not.toHaveBeenCalled();
  });
});
