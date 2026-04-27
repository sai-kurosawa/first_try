import { Test, TestingModule } from '@nestjs/testing';
import { CreateScheduleUseCase } from './create-schedule.usecase';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import { SessionFactory } from '../../domain/session/session.factory';
import { Course } from '../../domain/course/course.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('CreateScheduleUseCase', () => {
  let useCase: CreateScheduleUseCase;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let holidayRepository: jest.Mocked<HolidayRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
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
    const mockScheduleRepository: Partial<ScheduleRepository> = {
      create: jest.fn(),
    };

    const mockSessionRepository: Partial<SessionRepository> = {
      create: jest.fn(),
    };

    const mockCourseRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
    };

    const mockHolidayRepository: Partial<HolidayRepository> = {
      findAllByOrganizationId: jest.fn().mockResolvedValue([[], 0]),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateScheduleUseCase,
        SessionFactory,
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: SESSION_REPOSITORY, useValue: mockSessionRepository },
        { provide: COURSE_REPOSITORY, useValue: mockCourseRepository },
        { provide: HOLIDAY_REPOSITORY, useValue: mockHolidayRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<CreateScheduleUseCase>(CreateScheduleUseCase);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    holidayRepository = module.get(HOLIDAY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should create a schedule and generate sessions', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: mockStoreId,
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      courseId: course.id,
      startTime: '10:00',
      endTime: '11:00',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    courseRepository.findById.mockResolvedValue(course);
    scheduleRepository.create.mockResolvedValue();
    sessionRepository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(courseRepository.findById).toHaveBeenCalledWith(course.id);
    expect(scheduleRepository.create).toHaveBeenCalled();
    expect(result.courseId).toBe(course.id);
  });

  it('should throw NotFoundException when course not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto = {
      courseId: 'non-existent',
      startTime: '10:00',
      endTime: '11:00',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    courseRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when course belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: mockStoreId,
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: 'other-org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      courseId: course.id,
      startTime: '10:00',
      endTime: '11:00',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    courseRepository.findById.mockResolvedValue(course);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: mockStoreId,
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      courseId: course.id,
      startTime: '10:00',
      endTime: '11:00',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    courseRepository.findById.mockResolvedValue(course);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when course storeId is not in storeIds', async () => {
    const user = createUserContext(mockOrganizationId, ['other-store']);
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: mockStoreId,
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      courseId: course.id,
      startTime: '10:00',
      endTime: '11:00',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['other-store']);
    courseRepository.findById.mockResolvedValue(course);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.create).not.toHaveBeenCalled();
  });

  it('should set optional dates when provided', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: mockStoreId,
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      courseId: course.id,
      startTime: '10:00',
      endTime: '11:00',
      recurrenceEndAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    courseRepository.findById.mockResolvedValue(course);
    scheduleRepository.create.mockResolvedValue();
    sessionRepository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(result.recurrenceEndAt?.getTime()).toBe(dto.recurrenceEndAt.getTime());
  });
});
