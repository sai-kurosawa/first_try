import { Test, TestingModule } from '@nestjs/testing';
import { GetScheduleUseCase } from './get-schedule.usecase';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('GetScheduleUseCase', () => {
  let useCase: GetScheduleUseCase;
  let repository: jest.Mocked<ScheduleRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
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
    const mockRepository: Partial<ScheduleRepository> = {
      findById: jest.fn(),
    };
    const mockCourseRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
    };
    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetScheduleUseCase,
        { provide: SCHEDULE_REPOSITORY, useValue: mockRepository },
        { provide: COURSE_REPOSITORY, useValue: mockCourseRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<GetScheduleUseCase>(GetScheduleUseCase);
    repository = module.get(SCHEDULE_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should return a schedule', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(schedule);
    courseRepository.findById.mockResolvedValue(
      Course.reconstitute({
        id: 'course-1',
        name: 'Course Name',
        description: 'desc',
        categoryId: 'cat',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        organizationId: mockOrganizationId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );

    const result = await useCase.execute(schedule.id, user);

    expect(result.id).toBe(schedule.id);
    expect(result.courseId).toBe(schedule.courseId);
    expect(result.courseName).toBe('Course Name');
  });

  it('should throw NotFoundException when schedule not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', user)).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when schedule belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: 'other-org',
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, user)).rejects.toThrow(ForbiddenException);
  });

  it('should throw NotFoundException when schedule belongs to different store', async () => {
    const user = createUserContext(mockOrganizationId, ['store-other']);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-other']);
    repository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, user)).rejects.toThrow(NotFoundException);
  });
});
