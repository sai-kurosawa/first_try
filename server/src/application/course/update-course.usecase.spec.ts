import { Test, TestingModule } from '@nestjs/testing';
import { UpdateCourseUseCase } from './update-course.usecase';
import { COURSE_REPOSITORY } from '../../domain/course/course.repository';
import { CATEGORY_REPOSITORY } from '../../domain/category/category.repository';
import { UpdateCourseDto } from './dto/course.dto';
import { Course } from '../../domain/course/course.entity';
import { Category } from '../../domain/category/category.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/persistence/prisma.service';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { SessionFactory } from '../../domain/session/session.factory';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { Session } from '../../domain/session/session.entity';

describe('UpdateCourseUseCase', () => {
  let useCase: UpdateCourseUseCase;
  let repository: any;
  let categoryRepository: any;
  let storeAccessService: jest.Mocked<StoreAccessService>;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let holidayRepository: jest.Mocked<HolidayRepository>;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let prismaService: any;

  const organizationId = 'org-1';
  const courseId = 'course-1';
  let existingCourse: Course;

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
    const mockRepository = {
      findById: jest.fn(),
      update: jest.fn(),
    };

    const mockCategoryRepository = {
      findById: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const mockScheduleRepository: Partial<ScheduleRepository> = {
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockSessionRepository: Partial<SessionRepository> = {
      findByScheduleId: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    };

    const mockHolidayRepository: Partial<HolidayRepository> = {
      findAllByOrganizationId: jest.fn().mockResolvedValue([[], 0]),
    };

    const mockReservationRepository: Partial<ReservationRepository> = {
      findByScheduleId: jest.fn(),
      findBySessionId: jest.fn(),
    };

    const mockPrismaService = {
      courseReminderMailTemplate: {
        deleteMany: jest.fn(),
        createMany: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateCourseUseCase,
        SessionFactory,
        { provide: COURSE_REPOSITORY, useValue: mockRepository },
        { provide: CATEGORY_REPOSITORY, useValue: mockCategoryRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: SESSION_REPOSITORY, useValue: mockSessionRepository },
        { provide: HOLIDAY_REPOSITORY, useValue: mockHolidayRepository },
        { provide: RESERVATION_REPOSITORY, useValue: mockReservationRepository },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    useCase = module.get<UpdateCourseUseCase>(UpdateCourseUseCase);
    repository = module.get(COURSE_REPOSITORY);
    categoryRepository = module.get(CATEGORY_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    holidayRepository = module.get(HOLIDAY_REPOSITORY);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    prismaService = module.get(PrismaService);

    // PrismaServiceのモックを設定
    prismaService.courseReminderMailTemplate.deleteMany = jest.fn().mockResolvedValue({ count: 0 });
    prismaService.courseReminderMailTemplate.createMany = jest.fn().mockResolvedValue({ count: 0 });
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([]);

    // ScheduleRepositoryとSessionRepositoryのモックを設定
    scheduleRepository.findAllByOrganizationId = jest.fn().mockResolvedValue([[], 0]);
    scheduleRepository.create = jest.fn().mockResolvedValue(undefined);
    scheduleRepository.update = jest.fn().mockResolvedValue(undefined);
    scheduleRepository.delete = jest.fn().mockResolvedValue(undefined);
    sessionRepository.findByScheduleId = jest.fn().mockResolvedValue([]);
    sessionRepository.create = jest.fn().mockResolvedValue(undefined);
    sessionRepository.delete = jest.fn().mockResolvedValue(undefined);
    reservationRepository.findByScheduleId = jest.fn().mockResolvedValue([]);
    reservationRepository.findBySessionId = jest.fn().mockResolvedValue([]);

    existingCourse = Course.reconstitute({
      id: courseId,
      name: 'Old Name',
      description: 'Old Desc',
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
  });

  afterEach(() => {
    // 各テスト後にモックをリセット
    jest.resetAllMocks();
  });

  it('should update a course with dates', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      validStartAt: '2023-02-01',
      validEndAt: '2023-03-01',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('New Name');
    expect(result.validStartAt).toBeInstanceOf(Date);
    expect(result.validEndAt).toBeInstanceOf(Date);
  });

  it('should update a course with mail template IDs', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      confirmationMailTemplateId: 'ea65b7e2-7835-46cd-8eef-cf8b3d4f789e',
      cancelMailTemplateId: '6e2c61fa-26c2-4e53-ada6-808a8521b4c6',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(result.confirmationMailTemplateId).toBe(dto.confirmationMailTemplateId);
    expect(result.cancelMailTemplateId).toBe(dto.cancelMailTemplateId);
  });

  it('should update a course without dates', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = { name: 'New Name' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(result.name).toBe('New Name');
    // Should preserve existing dates or remain undefined if they were undefined
  });

  it('should throw NotFoundException if course not found', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(courseId, {}, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if org id does not match', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const otherOrgCourse = Course.reconstitute({
      ...(existingCourse as any)['props'],
      organizationId: 'other-org',
    });
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(otherOrgCourse);

    await expect(useCase.execute(courseId, {}, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if course belongs to different store', async () => {
    const user = createUserContext(organizationId, ['store-2']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findById.mockResolvedValue(existingCourse);

    await expect(useCase.execute(courseId, {}, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if storeIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(existingCourse);

    await expect(useCase.execute(courseId, {}, user)).rejects.toThrow(NotFoundException);
  });

  it('should update a course with empty string dates', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      validStartAt: '',
      validEndAt: '',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('New Name');
    expect(result.validStartAt).toBeUndefined();
    expect(result.validEndAt).toBeUndefined();
  });

  it('should update a course with categoryId change', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      categoryId: 'cat-2',
    };

    const newCategory = Category.reconstitute({
      id: 'cat-2',
      name: 'New Category',
      organizationId: organizationId,
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(newCategory);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(categoryRepository.findById).toHaveBeenCalledWith('cat-2');
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('New Name');
  });

  it('should throw NotFoundException if new category not found when updating categoryId', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      categoryId: 'cat-2',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(null);
    // repository.updateは呼ばれるべきではないが、念のためモックを設定
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    await expect(useCase.execute(courseId, dto, user)).rejects.toThrow(
      new NotFoundException(`Category with id ${dto.categoryId} not found`),
    );
  });

  it('should throw NotFoundException if new category organizationId does not match when updating categoryId', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      categoryId: 'cat-2',
    };

    const newCategory = Category.reconstitute({
      id: 'cat-2',
      name: 'New Category',
      organizationId: 'other-org',
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(newCategory);
    // repository.updateは呼ばれるべきではないが、念のためモックを設定
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    await expect(useCase.execute(courseId, dto, user)).rejects.toThrow(
      new NotFoundException(`Category with id ${dto.categoryId} not found`),
    );
  });

  it('should throw NotFoundException if new category storeId is not in storeIds when updating categoryId', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      categoryId: 'cat-2',
    };

    const newCategory = Category.reconstitute({
      id: 'cat-2',
      name: 'New Category',
      organizationId: organizationId,
      storeId: 'store-2',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(newCategory);
    // repository.updateは呼ばれるべきではないが、念のためモックを設定
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    await expect(useCase.execute(courseId, dto, user)).rejects.toThrow(
      new NotFoundException(`Category with id ${dto.categoryId} not found`),
    );
  });

  it('should throw NotFoundException if storeIds is empty when updating categoryId', async () => {
    const user = createUserContext(organizationId, []);
    const dto: UpdateCourseDto = {
      categoryId: 'cat-2',
    };

    const newCategory = Category.reconstitute({
      id: 'cat-2',
      name: 'New Category',
      organizationId: organizationId,
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(newCategory);

    // storeIdsが空の場合、コースのチェックで先にエラーが発生する
    await expect(useCase.execute(courseId, dto, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if new category storeId is not in storeIds when updating categoryId (storeIds not empty)', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      categoryId: 'cat-2',
    };

    const newCategory = Category.reconstitute({
      id: 'cat-2',
      name: 'New Category',
      organizationId: organizationId,
      storeId: 'store-2',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // コースのstoreIdはstoreIdsに含まれているが、カテゴリーのstoreIdは含まれていない
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(newCategory);
    // repository.updateは呼ばれるべきではないが、念のためモックを設定
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    await expect(useCase.execute(courseId, dto, user)).rejects.toThrow(
      new NotFoundException(`Category with id ${dto.categoryId} not found`),
    );
  });

  it('should update a course with reservationFormFields', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      reservationFormFields: [
        {
          label: '緊急連絡先',
          type: 'tel' as any,
          required: true,
        },
      ],
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('New Name');
    expect(result.reservationFormFields).toBeDefined();
    expect(Array.isArray(result.reservationFormFields)).toBe(true);
    expect(result.reservationFormFields?.length).toBe(1);
  });

  it('should update a course with reservationFormFields set to null', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      reservationFormFields: null as any,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('New Name');
  });

  it('should update a course without reservationFormFields', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));

    const result = await useCase.execute(courseId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe('New Name');
  });

  it('should update a course with reminderMailTemplates', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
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

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    prismaService.courseReminderMailTemplate.deleteMany = jest.fn().mockResolvedValue({ count: 0 });
    prismaService.courseReminderMailTemplate.createMany = jest.fn().mockResolvedValue({ count: 2 });
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([
      { mailTemplateId: 'template-1', hoursBefore: 3 },
      { mailTemplateId: 'template-2', hoursBefore: 1 },
    ]);

    const result = await useCase.execute(courseId, dto, user);

    expect(prismaService.courseReminderMailTemplate.deleteMany).toHaveBeenCalledWith({
      where: { courseId: courseId },
    });
    expect(prismaService.courseReminderMailTemplate.createMany).toHaveBeenCalledWith({
      data: [
        {
          courseId: courseId,
          mailTemplateId: 'template-1',
          hoursBefore: 3,
          storeId: 'store-1',
          organizationId: organizationId,
        },
        {
          courseId: courseId,
          mailTemplateId: 'template-2',
          hoursBefore: 1,
          storeId: 'store-1',
          organizationId: organizationId,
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

  it('should update a course with empty reminderMailTemplates array', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      reminderMailTemplates: [],
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    prismaService.courseReminderMailTemplate.deleteMany = jest.fn().mockResolvedValue({ count: 0 });
    prismaService.courseReminderMailTemplate.findMany = jest.fn().mockResolvedValue([]);

    const result = await useCase.execute(courseId, dto, user);

    expect(prismaService.courseReminderMailTemplate.deleteMany).toHaveBeenCalledWith({
      where: { courseId: courseId },
    });
    expect(prismaService.courseReminderMailTemplate.createMany).not.toHaveBeenCalled();
    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(0);
  });

  it('should update a course without reminderMailTemplates', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    prismaService.courseReminderMailTemplate.findMany = jest
      .fn()
      .mockResolvedValue([{ mailTemplateId: 'template-1', hoursBefore: 3 }]);

    const result = await useCase.execute(courseId, dto, user);

    expect(prismaService.courseReminderMailTemplate.deleteMany).not.toHaveBeenCalled();
    expect(prismaService.courseReminderMailTemplate.createMany).not.toHaveBeenCalled();
    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(1);
  });

  it('should update reminderMailTemplates when categoryId changes', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'New Name',
      categoryId: 'cat-2',
      reminderMailTemplates: [
        {
          mailTemplateId: 'template-1',
          hoursBefore: 5,
        },
      ],
    };

    const newCategory = Category.reconstitute({
      id: 'cat-2',
      name: 'New Category',
      organizationId: organizationId,
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    categoryRepository.findById.mockResolvedValue(newCategory);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    prismaService.courseReminderMailTemplate.deleteMany = jest.fn().mockResolvedValue({ count: 0 });
    prismaService.courseReminderMailTemplate.createMany = jest.fn().mockResolvedValue({ count: 1 });
    prismaService.courseReminderMailTemplate.findMany = jest
      .fn()
      .mockResolvedValue([{ mailTemplateId: 'template-1', hoursBefore: 5 }]);

    const result = await useCase.execute(courseId, dto, user);

    expect(prismaService.courseReminderMailTemplate.createMany).toHaveBeenCalledWith({
      data: [
        {
          courseId: courseId,
          mailTemplateId: 'template-1',
          hoursBefore: 5,
          storeId: 'store-1',
          organizationId: organizationId,
        },
      ],
    });
    expect(result.reminderMailTemplates).toBeDefined();
    expect(result.reminderMailTemplates?.length).toBe(1);
  });

  it('should update course with schedules', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'Updated Name',
      schedules: [
        {
          startTime: '10:00',
          endTime: '11:00',
        },
      ],
    };

    const existingSchedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startTime: '09:00',
      endTime: '10:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const existingSession = Session.reconstitute({
      id: 'session-1',
      scheduleId: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startAt: new Date(),
      endAt: new Date(),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    scheduleRepository.findAllByOrganizationId = jest
      .fn()
      .mockResolvedValue([[existingSchedule], 1]);
    sessionRepository.findByScheduleId = jest.fn().mockResolvedValue([existingSession]);
    reservationRepository.findByScheduleId = jest.fn().mockResolvedValue([]);
    reservationRepository.findBySessionId = jest.fn().mockResolvedValue([]);

    const result = await useCase.execute(courseId, dto, user);

    expect(scheduleRepository.findAllByOrganizationId).toHaveBeenCalled();
    expect(sessionRepository.findByScheduleId).toHaveBeenCalledWith('schedule-1', organizationId);
    expect(sessionRepository.delete).toHaveBeenCalledWith('session-1');
    expect(scheduleRepository.delete).toHaveBeenCalledWith('schedule-1');
    expect(scheduleRepository.create).toHaveBeenCalledTimes(1);
    expect(result.schedules).toBeDefined();
    expect(result.schedules?.length).toBe(1);
    expect(result.schedules?.[0].startTime).toBe('10:00');
    expect(result.schedules?.[0].endTime).toBe('11:00');
  });

  it('should update course without schedules (keep existing)', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'Updated Name',
    };

    const existingSchedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startTime: '09:00',
      endTime: '10:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    scheduleRepository.findAllByOrganizationId = jest
      .fn()
      .mockResolvedValue([[existingSchedule], 1]);

    const result = await useCase.execute(courseId, dto, user);

    expect(scheduleRepository.findAllByOrganizationId).toHaveBeenCalled();
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
    expect(scheduleRepository.create).not.toHaveBeenCalled();
    expect(result.schedules).toBeDefined();
    expect(result.schedules?.length).toBe(1);
    expect(result.schedules?.[0].id).toBe('schedule-1');
  });

  it('should throw BadRequestException when updating course with schedules that have reservations', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const dto: UpdateCourseDto = {
      name: 'Updated Name',
      schedules: [
        {
          startTime: '10:00',
          endTime: '11:00',
        },
      ],
    };

    const existingSchedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startTime: '09:00',
      endTime: '10:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    scheduleRepository.findAllByOrganizationId = jest
      .fn()
      .mockResolvedValue([[existingSchedule], 1]);
    reservationRepository.findByScheduleId = jest.fn().mockResolvedValue([
      {
        id: 'reservation-1',
        sessionId: 'session-1',
        customerId: 'customer-1',
        courseId: courseId,
        storeId: 'store-1',
        organizationId: organizationId,
        status: 'confirmed' as any,
        confirmationCode: 'CODE123',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any,
    ]);

    await expect(useCase.execute(courseId, dto, user)).rejects.toThrow(BadRequestException);
    expect(reservationRepository.findByScheduleId).toHaveBeenCalledWith('schedule-1');
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
  });

  it('should update existing schedule with id (keep reserved sessions, update schedule, create new sessions)', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    const futureDate = new Date(Date.now() + 86400000 * 7);
    const dto: UpdateCourseDto = {
      name: 'Updated Name',
      schedules: [
        {
          id: 'schedule-1',
          startTime: '14:00',
          endTime: '15:00',
          recurrencePattern: 'weekly:mon',
          recurrenceStartAt: '2020-01-01',
          recurrenceEndAt: '2020-01-31',
        },
      ],
    };

    const existingSchedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startTime: '09:00',
      endTime: '10:00',
      isActive: true,
      recurrencePattern: 'weekly:thu',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const sessionWithReservation = Session.reconstitute({
      id: 'session-with-res',
      scheduleId: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startAt: futureDate,
      endAt: futureDate,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const sessionWithoutReservation = Session.reconstitute({
      id: 'session-without-res',
      scheduleId: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startAt: futureDate,
      endAt: futureDate,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    repository.update.mockImplementation((course: Course) => Promise.resolve(course));
    scheduleRepository.findAllByOrganizationId = jest
      .fn()
      .mockResolvedValue([[existingSchedule], 1]);
    sessionRepository.findByScheduleId = jest
      .fn()
      .mockResolvedValue([sessionWithReservation, sessionWithoutReservation]);
    reservationRepository.findByScheduleId = jest.fn().mockResolvedValue([]);
    reservationRepository.findBySessionId = jest.fn().mockImplementation((sessionId: string) => {
      if (sessionId === 'session-with-res') return Promise.resolve([{ id: 'res-1' } as any]);
      return Promise.resolve([]);
    });
    sessionRepository.create = jest.fn().mockResolvedValue(undefined);

    const result = await useCase.execute(courseId, dto, user);

    expect(scheduleRepository.update).toHaveBeenCalledTimes(1);
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
    expect(sessionRepository.delete).toHaveBeenCalledTimes(1);
    expect(sessionRepository.delete).toHaveBeenCalledWith('session-without-res');
    expect(result.schedules).toBeDefined();
    expect(result.schedules?.length).toBe(1);
    expect(result.schedules?.[0].id).toBe('schedule-1');
    expect(result.schedules?.[0].startTime).toBe('14:00');
    expect(result.schedules?.[0].endTime).toBe('15:00');
  });
});
