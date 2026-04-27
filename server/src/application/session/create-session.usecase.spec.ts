import { Test, TestingModule } from '@nestjs/testing';
import { CreateSessionUseCase } from './create-session.usecase';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('CreateSessionUseCase', () => {
  let useCase: CreateSessionUseCase;
  let repository: jest.Mocked<SessionRepository>;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockCourseId = 'course-123';
  const mockStoreId = 'store-123';

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = [mockStoreId],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockRepository: Partial<SessionRepository> = {
      create: jest.fn(),
    };

    const mockScheduleRepository: Partial<ScheduleRepository> = {
      findById: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateSessionUseCase,
        { provide: SESSION_REPOSITORY, useValue: mockRepository },
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<CreateSessionUseCase>(CreateSessionUseCase);
    repository = module.get(SESSION_REPOSITORY);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should create a session', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      scheduleId: 'schedule-1',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(scheduleRepository.findById).toHaveBeenCalledWith('schedule-1');
    expect(repository.create).toHaveBeenCalled();
    expect(result.scheduleId).toBe(dto.scheduleId);
    expect(result.courseId).toBe(mockCourseId);
    expect(result.storeId).toBe(mockStoreId);
    expect(result.organizationId).toBe(mockOrganizationId);
  });

  it('should set isActive to true by default', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      scheduleId: 'schedule-1',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(result.isActive).toBe(true);
  });

  it('should respect isActive when provided', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      scheduleId: 'schedule-1',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
      isActive: true,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(result.isActive).toBe(true);
  });

  it('should throw NotFoundException when schedule not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto = {
      scheduleId: 'non-existent',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when schedule belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: 'other-org',
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      scheduleId: 'schedule-1',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const schedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      scheduleId: 'schedule-1',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when schedule storeId is not in storeIds', async () => {
    const user = createUserContext(mockOrganizationId, ['other-store']);
    const schedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      scheduleId: 'schedule-1',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['other-store']);
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });
});
