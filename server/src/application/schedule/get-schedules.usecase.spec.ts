import { Test, TestingModule } from '@nestjs/testing';
import { GetSchedulesUseCase } from './get-schedules.usecase';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('GetSchedulesUseCase', () => {
  let useCase: GetSchedulesUseCase;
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
      findAllByOrganizationId: jest.fn(),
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
        GetSchedulesUseCase,
        { provide: SCHEDULE_REPOSITORY, useValue: mockRepository },
        { provide: COURSE_REPOSITORY, useValue: mockCourseRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<GetSchedulesUseCase>(GetSchedulesUseCase);
    repository = module.get(SCHEDULE_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return all schedules for organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findAllByOrganizationId.mockResolvedValue([[schedule], 1]);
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

    const result = await useCase.execute(user);

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, undefined);
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.items[0].id).toBe(schedule.id);
    expect(result.items[0].courseId).toBe(schedule.courseId);
    expect(result.items[0].courseName).toBe('Course Name');
  });

  it('should return empty array when no schedules found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute(user);

    expect(result.items).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it('should filter schedules by storeIds', async () => {
    const user = createUserContext(mockOrganizationId, ['store-1']);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: 'store-1',
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([[schedule], 1]);
    courseRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(user, {
      filter: { storeId: 'store-1' },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      mockOrganizationId,
      expect.objectContaining({
        filter: expect.objectContaining({
          storeId: 'store-1',
        }),
      }),
    );
    expect(result.items).toHaveLength(1);
  });
});
