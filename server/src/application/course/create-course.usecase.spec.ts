import { Test, TestingModule } from '@nestjs/testing';
import { CreateCourseUseCase } from './create-course.usecase';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { CreateCourseDto } from './dto/course.dto';
import { Course } from '../../domain/course/course.entity';
import { Category } from '../../domain/category/category.entity';
import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/persistence/prisma.service';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import { SessionFactory } from '../../domain/session/session.factory';

describe('CreateCourseUseCase', () => {
  let useCase: CreateCourseUseCase;
  let repository: jest.Mocked<CourseRepository>;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let holidayRepository: jest.Mocked<HolidayRepository>;
  let prismaService: any;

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
    const mockRepository: Partial<CourseRepository> = {
      create: jest.fn(),
    };

    const mockCategoryRepository: Partial<CategoryRepository> = {
      findById: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const mockScheduleRepository: Partial<ScheduleRepository> = {
      create: jest.fn(),
    };

    const mockSessionRepository: Partial<SessionRepository> = {
      create: jest.fn(),
    };

    const mockHolidayRepository: Partial<HolidayRepository> = {
      findAllByOrganizationId: jest.fn().mockResolvedValue([[], 0]),
    };

    const mockPrismaService = {
      courseReminderMailTemplate: {
        createMany: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateCourseUseCase,
        SessionFactory,
        { provide: COURSE_REPOSITORY, useValue: mockRepository },
        { provide: CATEGORY_REPOSITORY, useValue: mockCategoryRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: SESSION_REPOSITORY, useValue: mockSessionRepository },
        { provide: HOLIDAY_REPOSITORY, useValue: mockHolidayRepository },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    useCase = module.get<CreateCourseUseCase>(CreateCourseUseCase);
    repository = module.get(COURSE_REPOSITORY);
    categoryRepository = module.get(CATEGORY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    holidayRepository = module.get(HOLIDAY_REPOSITORY);
    prismaService = module.get(PrismaService);

    // PrismaServiceのモックを設定
    prismaService.courseReminderMailTemplate.createMany = jest.fn().mockResolvedValue({ count: 0 });
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([]);

    // ScheduleRepositoryとSessionRepositoryのモックを設定
    scheduleRepository.create = jest.fn().mockResolvedValue(undefined);
    sessionRepository.create = jest.fn().mockResolvedValue(undefined);
  });

  it('should create a course with dates', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      validStartAt: '2023-01-01',
      validEndAt: '2023-12-31',
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(repository.create).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.organizationId).toBe(user.organizationId);
    expect(result.validStartAt).toBeInstanceOf(Date);
    expect(result.validEndAt).toBeInstanceOf(Date);
  });

  it('should create a course with categoryId', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      categoryId: 'cat-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1']);

    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'Test Category',
      organizationId: 'org-1',
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    categoryRepository.findById.mockResolvedValue(category);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(categoryRepository.findById).toHaveBeenCalledWith('cat-1');
    expect(result.categoryId).toBe('cat-1');
  });

  it('should create a course without dates', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(result.validStartAt).toBeUndefined();
    expect(result.validEndAt).toBeUndefined();
  });

  it('should create a course with empty string dates', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      validStartAt: '',
      validEndAt: '',
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(result.validStartAt).toBeUndefined();
    expect(result.validEndAt).toBeUndefined();
  });

  it('should create a course with mail template IDs', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      confirmationMailTemplateId: 'ea65b7e2-7835-46cd-8eef-cf8b3d4f789e',
      cancelMailTemplateId: '6e2c61fa-26c2-4e53-ada6-808a8521b4c6',
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(result.confirmationMailTemplateId).toBe(dto.confirmationMailTemplateId);
    expect(result.cancelMailTemplateId).toBe(dto.cancelMailTemplateId);
  });

  it('should throw NotFoundException if storeIds is empty', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', []);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(dto, user)).rejects.toThrow('Store access denied');
  });

  it('should throw NotFoundException if storeId is not in storeIds', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-2']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(dto, user)).rejects.toThrow('Store access denied');
  });

  it('should throw NotFoundException if category not found', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      categoryId: 'cat-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    categoryRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      `Category with id ${dto.categoryId} not found`,
    );
  });

  it('should throw NotFoundException if category organizationId does not match', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      categoryId: 'cat-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1']);

    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'Test Category',
      organizationId: 'other-org',
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    categoryRepository.findById.mockResolvedValue(category);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      `Category with id ${dto.categoryId} not found`,
    );
  });

  it('should throw NotFoundException if category storeId does not match selected store', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      categoryId: 'cat-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1', 'store-2']);

    const category = Category.reconstitute({
      id: 'cat-1',
      name: 'Test Category',
      organizationId: 'org-1',
      storeId: 'store-2', // categoryのstoreIdがdto.storeIdと異なる
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1', 'store-2']);
    categoryRepository.findById.mockResolvedValue(category);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(dto, user)).rejects.toThrow(
      'Category does not belong to the selected store',
    );
  });

  it('should create a course with reservationFormFields', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      reservationFormFields: [
        {
          label: '緊急連絡先',
          type: 'tel' as any,
          required: true,
        },
      ],
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(result.reservationFormFields).toBeDefined();
    expect(Array.isArray(result.reservationFormFields)).toBe(true);
    expect(result.reservationFormFields?.length).toBe(1);
  });

  it('should create a course without reservationFormFields', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(result.reservationFormFields).toBeUndefined();
  });

  it('should create a course with reminderMailTemplates', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      reminderMailTemplates: [
        {
          mailTemplateId: 'template-1',
          hoursBefore: 3,
        },
        {
          mailTemplateId: 'template-2',
          hoursBefore: 1,
        },
      ],
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));
    prismaService.courseReminderMailTemplate.createMany = jest.fn().mockResolvedValue({ count: 2 });
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([
      { mailTemplateId: 'template-1', hoursBefore: 3 },
      { mailTemplateId: 'template-2', hoursBefore: 1 },
    ]);

    const result = await useCase.execute(dto, user);

    expect(prismaService.courseReminderMailTemplate.createMany).toHaveBeenCalledWith({
      data: [
        {
          courseId: expect.any(String),
          mailTemplateId: 'template-1',
          hoursBefore: 3,
          storeId: 'store-1',
          organizationId: 'org-1',
        },
        {
          courseId: expect.any(String),
          mailTemplateId: 'template-2',
          hoursBefore: 1,
          storeId: 'store-1',
          organizationId: 'org-1',
        },
      ],
    });
    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(2);
    expect(result.reminderMailTemplates?.[0].mailTemplateId).toBe('template-1');
    expect(result.reminderMailTemplates?.[0].hoursBefore).toBe(3);
    expect(result.reminderMailTemplates?.[1].mailTemplateId).toBe('template-2');
    expect(result.reminderMailTemplates?.[1].hoursBefore).toBe(1);
  });

  it('should create a course without reminderMailTemplates', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(prismaService.courseReminderMailTemplate.createMany).not.toHaveBeenCalled();
    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(0);
  });

  it('should create a course with empty reminderMailTemplates array', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      reminderMailTemplates: [],
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(prismaService.courseReminderMailTemplate.createMany).not.toHaveBeenCalled();
    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(0);
  });

  it('should create a course with schedules', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      schedules: [
        {
          startTime: '10:00',
          endTime: '11:00',
        },
        {
          startTime: '14:00',
          endTime: '15:00',
          recurrencePattern: 'weekly',
        },
      ],
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(scheduleRepository.create).toHaveBeenCalledTimes(2);
    expect(result.schedules).toBeDefined();
    expect(result.schedules?.length).toBe(2);
    expect(result.schedules?.[0].startTime).toBe('10:00');
    expect(result.schedules?.[0].endTime).toBe('11:00');
    expect(result.schedules?.[1].startTime).toBe('14:00');
    expect(result.schedules?.[1].endTime).toBe('15:00');
  });

  it('should create a course without schedules', async () => {
    const dto: CreateCourseDto = {
      name: 'Test Course',
      description: 'Desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
    };
    const user = createUserContext('org-1', ['store-1']);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.create.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(dto, user);

    expect(scheduleRepository.create).not.toHaveBeenCalled();
    expect(result.schedules).toBeDefined();
    expect(result.schedules?.length).toBe(0);
  });
});
