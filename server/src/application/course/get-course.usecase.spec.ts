import { Test, TestingModule } from '@nestjs/testing';
import { GetCourseUseCase } from './get-course.usecase';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { NotFoundException } from '@nestjs/common';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Category } from '../../domain/category/category.entity';
import { Store } from '../../domain/store/store.entity';
import { PrismaService } from '../../infrastructure/persistence/prisma.service';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';

describe('GetCourseUseCase', () => {
  let useCase: GetCourseUseCase;
  let repository: jest.Mocked<CourseRepository>;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let prismaService: any;

  const organizationId = 'org-1';
  const courseId = 'course-1';
  const existingCourse = Course.reconstitute({
    id: courseId,
    name: 'Name',
    description: 'Desc',
    categoryId: 'cat-1',
    storeId: 'store-1',
    capacity: 10,
    duration: 60,
    basePrice: 1000,
    organizationId: organizationId,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const createUserContext = (
    orgId: string,
    storeIds: string[] = ['store-1'],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId: orgId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
    };
    const mockCategoryRepository: Partial<CategoryRepository> = {
      findById: jest.fn(),
    };
    const mockStoreRepository: Partial<StoreRepository> = {
      findById: jest.fn(),
    };
    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const mockScheduleRepository: Partial<ScheduleRepository> = {
      findAllByOrganizationId: jest.fn(),
    };

    const mockPrismaService = {
      courseReminderMailTemplate: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetCourseUseCase,
        { provide: COURSE_REPOSITORY, useValue: mockRepository },
        { provide: CATEGORY_REPOSITORY, useValue: mockCategoryRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    useCase = module.get<GetCourseUseCase>(GetCourseUseCase);
    repository = module.get(COURSE_REPOSITORY);
    categoryRepository = module.get(CATEGORY_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    prismaService = module.get(PrismaService);

    // PrismaServiceのモックを設定
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([]);

    // ScheduleRepositoryのモックを設定
    scheduleRepository.findAllByOrganizationId = jest.fn().mockResolvedValue([[], 0]);
  });

  it('should return a course', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(
      Category.reconstitute({
        id: 'cat-1',
        name: 'Category Name',
        organizationId,
        storeId: 'store-1',
        rank: 0,
        validStartAt: null,
        validEndAt: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    storeRepository.findById.mockResolvedValue(
      Store.reconstitute({
        id: 'store-1',
        name: 'Store Name',
        code: 'code',
        organizationId,
        address: 'addr',
        phone: '000',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );

    const result = await useCase.execute(courseId, user);

    expect(result.id).toBe(courseId);
    expect(result.categoryName).toBe('Category Name');
    expect(result.storeName).toBe('Store Name');
  });

  it('should throw NotFoundException if course not found', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(courseId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if course belongs to different store', async () => {
    const user = createUserContext(organizationId, ['store-2']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findById.mockResolvedValue(existingCourse);

    await expect(useCase.execute(courseId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if storeIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(existingCourse);

    await expect(useCase.execute(courseId, user)).rejects.toThrow(NotFoundException);
  });

  it('should return a course with reminderMailTemplates', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(
      Category.reconstitute({
        id: 'cat-1',
        name: 'Category Name',
        organizationId,
        storeId: 'store-1',
        rank: 0,
        validStartAt: null,
        validEndAt: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    storeRepository.findById.mockResolvedValue(
      Store.reconstitute({
        id: 'store-1',
        name: 'Store Name',
        code: 'code',
        organizationId,
        address: 'addr',
        phone: '000',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([
      { mailTemplateId: 'template-1', hoursBefore: 3 },
      { mailTemplateId: 'template-2', hoursBefore: 1 },
    ]);

    const result = await useCase.execute(courseId, user);

    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(2);
    expect(result.reminderMailTemplates?.[0].mailTemplateId).toBe('template-1');
    expect(result.reminderMailTemplates?.[0].hoursBefore).toBe(3);
    expect(result.reminderMailTemplates?.[1].mailTemplateId).toBe('template-2');
    expect(result.reminderMailTemplates?.[1].hoursBefore).toBe(1);
  });

  it('should return a course without reminderMailTemplates', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(
      Category.reconstitute({
        id: 'cat-1',
        name: 'Category Name',
        organizationId,
        storeId: 'store-1',
        rank: 0,
        validStartAt: null,
        validEndAt: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    storeRepository.findById.mockResolvedValue(
      Store.reconstitute({
        id: 'store-1',
        name: 'Store Name',
        code: 'code',
        organizationId,
        address: 'addr',
        phone: '000',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([]);

    const result = await useCase.execute(courseId, user);

    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(0);
  });

  it('should return a course with schedules', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(
      Category.reconstitute({
        id: 'cat-1',
        name: 'Category Name',
        organizationId,
        storeId: 'store-1',
        rank: 0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    storeRepository.findById.mockResolvedValue(
      Store.reconstitute({
        id: 'store-1',
        name: 'Store Name',
        code: 'code',
        organizationId,
        address: 'addr',
        phone: '000',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([]);

    const existingSchedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    scheduleRepository.findAllByOrganizationId = jest
      .fn()
      .mockResolvedValue([[existingSchedule], 1]);

    const result = await useCase.execute(courseId, user);

    expect(scheduleRepository.findAllByOrganizationId).toHaveBeenCalledWith(organizationId, {
      filter: { courseId: courseId },
    });
    expect(result.schedules).toBeDefined();
    expect(result.schedules?.length).toBe(1);
    expect(result.schedules?.[0].id).toBe('schedule-1');
    expect(result.schedules?.[0].startTime).toBe('10:00');
    expect(result.schedules?.[0].endTime).toBe('11:00');
  });
});
