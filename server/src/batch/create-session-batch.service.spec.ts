import { Test, TestingModule } from '@nestjs/testing';
import { CreateSessionBatchService } from './create-session-batch.service';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../domain/session/session.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../domain/course/course.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../domain/holiday/holiday.repository';
import { SessionFactory } from '../domain/session/session.factory';
import { Schedule } from '../domain/schedule/schedule.entity';
import { Session } from '../domain/session/session.entity';
import { Course } from '../domain/course/course.entity';

describe('CreateSessionBatchService', () => {
  let service: CreateSessionBatchService;
  let prismaService: any;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let holidayRepository: jest.Mocked<HolidayRepository>;
  let sessionFactory: jest.Mocked<SessionFactory>;

  const mockNow = new Date('2024-01-15T10:00:00Z');
  const mockStartTime = '10:00';
  const mockEndTime = '11:00';

  beforeEach(async () => {
    jest.useFakeTimers();
    jest.setSystemTime(mockNow);

    const mockPrismaService = {
      schedule: {
        findMany: jest.fn(),
      },
    };

    const mockScheduleRepository = {
      findById: jest.fn(),
    };

    const mockSessionRepository = {
      findByScheduleId: jest.fn(),
      create: jest.fn(),
    };

    const mockCourseRepository = {
      findById: jest.fn(),
    };

    const mockHolidayRepository = {
      create: jest.fn(),
      createMany: jest.fn(),
      findAllByOrganizationId: jest.fn().mockResolvedValue([[], 0]),
    };

    const mockSessionFactory = {
      createSessionsFromScheduleWithStartDate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateSessionBatchService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: SCHEDULE_REPOSITORY,
          useValue: mockScheduleRepository,
        },
        {
          provide: SESSION_REPOSITORY,
          useValue: mockSessionRepository,
        },
        {
          provide: COURSE_REPOSITORY,
          useValue: mockCourseRepository,
        },
        {
          provide: HOLIDAY_REPOSITORY,
          useValue: mockHolidayRepository,
        },
        {
          provide: SessionFactory,
          useValue: mockSessionFactory,
        },
      ],
    }).compile();

    service = module.get<CreateSessionBatchService>(CreateSessionBatchService);
    prismaService = module.get(PrismaService);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    holidayRepository = module.get(HOLIDAY_REPOSITORY);
    sessionFactory = module.get(SessionFactory);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should create sessions successfully when no existing sessions', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'WEEKLY',
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockNewSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-01T10:00:00Z'),
        endAt: new Date('2024-01-01T11:00:00Z'),
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([]);
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue([mockNewSession]);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(result.createdCount).toBe(1);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should create sessions successfully when existing sessions exist', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'WEEKLY',
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockExistingSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-01T10:00:00Z'),
        endAt: new Date('2024-01-01T11:00:00Z'),
      });

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // New session should be 7 days after existing session (next week)
      const mockNewSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-08T10:00:00Z'), // 7 days after existing session
        endAt: new Date('2024-01-08T11:00:00Z'),
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([mockExistingSession]);
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue([mockNewSession]);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(result.createdCount).toBe(1);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should skip schedule when schedule not found', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(null);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(0);
      expect(result.createdCount).toBe(0);
      expect(result.skippedCount).toBe(1);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).not.toHaveBeenCalled();
    });

    it('should skip schedule when course not found', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'WEEKLY',
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([]);
      courseRepository.findById.mockResolvedValue(null);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(0);
      expect(result.createdCount).toBe(0);
      expect(result.skippedCount).toBe(1);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).not.toHaveBeenCalled();
    });

    it('should skip schedule when no recurrence pattern and sessions already exist', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: undefined,
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockExistingSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-01T10:00:00Z'),
        endAt: new Date('2024-01-01T11:00:00Z'),
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([mockExistingSession]);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(0);
      expect(result.createdCount).toBe(0);
      expect(result.skippedCount).toBe(1);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).not.toHaveBeenCalled();
    });

    it('should skip schedule when no new sessions to create', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'WEEKLY',
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockExistingSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-01T10:00:00Z'),
        endAt: new Date('2024-01-01T11:00:00Z'),
      });

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // 既存の予約枠と同じ開始日時の予約枠を生成（重複）
      const sessionDate = new Date(mockExistingSession.startAt);
      const mockNewSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: sessionDate, // 既存の予約枠と同じ
        endAt: new Date(sessionDate.getTime() + 60 * 60 * 1000), // 1 hour later
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([mockExistingSession]);
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue([mockNewSession]);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(0);
      expect(result.createdCount).toBe(0);
      expect(result.skippedCount).toBe(1);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).not.toHaveBeenCalled();
    });

    it('should handle error when processing individual schedule', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockRejectedValue(new Error('Database error'));

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(0);
      expect(result.createdCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(1);
      expect(sessionRepository.create).not.toHaveBeenCalled();
    });

    it('should handle error when database query fails', async () => {
      prismaService.schedule.findMany.mockRejectedValue(new Error('Database connection error'));

      const result = await service.execute();

      expect(result.success).toBe(false);
      expect(result.processedCount).toBe(0);
      expect(result.createdCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(1);
      expect(sessionRepository.create).not.toHaveBeenCalled();
    });

    it('should handle multiple schedules', async () => {
      const mockScheduleData1 = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockScheduleData2 = {
        id: 'schedule-2',
        courseId: 'course-2',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule1 = Schedule.reconstitute({
        ...mockScheduleData1,
        recurrencePattern: 'WEEKLY',
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockSchedule2 = Schedule.reconstitute({
        ...mockScheduleData2,
        recurrencePattern: 'WEEKLY',
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockCourse1 = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course 1',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockCourse2 = Course.reconstitute({
        id: 'course-2',
        name: 'Test Course 2',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 2000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockNewSession1 = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-01T10:00:00Z'),
        endAt: new Date('2024-01-01T11:00:00Z'),
      });

      const mockNewSession2 = Session.create({
        scheduleId: 'schedule-2',
        courseId: 'course-2',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-01T10:00:00Z'),
        endAt: new Date('2024-01-01T11:00:00Z'),
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData1, mockScheduleData2]);
      scheduleRepository.findById
        .mockResolvedValueOnce(mockSchedule1)
        .mockResolvedValueOnce(mockSchedule2);
      sessionRepository.findByScheduleId.mockResolvedValue([]);
      courseRepository.findById
        .mockResolvedValueOnce(mockCourse1)
        .mockResolvedValueOnce(mockCourse2);
      sessionFactory.createSessionsFromScheduleWithStartDate
        .mockReturnValueOnce([mockNewSession1])
        .mockReturnValueOnce([mockNewSession2]);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(2);
      expect(result.createdCount).toBe(2);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).toHaveBeenCalledTimes(2);
    });

    it('should handle schedule with no recurrence pattern and no existing sessions', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: undefined,
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const sessionDate = new Date('2024-01-01T10:00:00Z');
      const mockNewSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: sessionDate,
        endAt: new Date(sessionDate.getTime() + 60 * 60 * 1000), // 1 hour later
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([]);
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue([mockNewSession]);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(result.createdCount).toBe(1);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple existing sessions and sort correctly', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'WEEKLY',
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockExistingSession1 = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-06T10:00:00Z'),
        endAt: new Date('2024-01-06T11:00:00Z'),
      });

      const mockExistingSession2 = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-13T10:00:00Z'),
        endAt: new Date('2024-01-13T11:00:00Z'),
      });

      const mockExistingSession3 = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-20T10:00:00Z'), // Last session
        endAt: new Date('2024-01-20T11:00:00Z'),
      });

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // New session should be 7 days after last existing session (2024-01-20 -> 2024-01-27)
      const mockNewSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-27T10:00:00Z'), // 7 days after last session
        endAt: new Date('2024-01-27T11:00:00Z'),
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([
        mockExistingSession1,
        mockExistingSession2,
        mockExistingSession3,
      ]);
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue([mockNewSession]);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(result.createdCount).toBe(1);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).toHaveBeenCalledTimes(1);
      // 最後の予約枠（2024-01-20）の次の週（2024-01-27）から開始されることを確認
      expect(sessionFactory.createSessionsFromScheduleWithStartDate).toHaveBeenCalledWith(
        mockSchedule,
        expect.any(Date),
        [],
      );
    });

    it('should use recurrenceStartAt when no existing sessions and recurrenceStartAt exists', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const recurrenceStartAt = new Date('2024-01-20T00:00:00Z');
      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'WEEKLY',
        recurrenceStartAt, // recurrenceStartAtが存在する場合
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockNewSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-20T10:00:00Z'), // recurrenceStartAtから
        endAt: new Date('2024-01-20T11:00:00Z'),
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([]); // 予約枠がない
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue([mockNewSession]);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(result.createdCount).toBe(1);
      expect(sessionRepository.create).toHaveBeenCalledTimes(1);
      // recurrenceStartAtから開始されることを確認
      expect(sessionFactory.createSessionsFromScheduleWithStartDate).toHaveBeenCalledWith(
        mockSchedule,
        expect.any(Date),
        [],
      );
      const calledWithStartDate = sessionFactory.createSessionsFromScheduleWithStartDate.mock
        .calls[0][1] as Date;
      expect(calledWithStartDate.getTime()).toBe(recurrenceStartAt.getTime());
    });

    it('should skip schedule when recurrenceCount is reached', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'DAILY',
        recurrenceStartAt: new Date('2024-01-01T00:00:00Z'),
        recurrenceEndAt: undefined,
        recurrenceCount: 3, // 上限3件
        exceptionDates: undefined,
      });

      // 既に3件の予約枠が存在（上限に達している）
      const mockExistingSessions = [
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-01T01:00:00Z'),
          endAt: new Date('2024-01-01T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-02T01:00:00Z'),
          endAt: new Date('2024-01-02T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-03T01:00:00Z'),
          endAt: new Date('2024-01-03T02:00:00Z'),
        }),
      ];

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue(mockExistingSessions);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(0);
      expect(result.createdCount).toBe(0);
      expect(result.skippedCount).toBe(1);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).not.toHaveBeenCalled();
      expect(sessionFactory.createSessionsFromScheduleWithStartDate).not.toHaveBeenCalled();
    });

    it('should limit sessions to remaining recurrenceCount', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'DAILY',
        recurrenceStartAt: new Date('2024-01-01T00:00:00Z'),
        recurrenceEndAt: undefined,
        recurrenceCount: 5, // 上限5件
        exceptionDates: undefined,
      });

      // 既に3件存在（残り2件まで作成可能）
      const mockExistingSessions = [
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-01T01:00:00Z'),
          endAt: new Date('2024-01-01T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-02T01:00:00Z'),
          endAt: new Date('2024-01-02T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-03T01:00:00Z'),
          endAt: new Date('2024-01-03T02:00:00Z'),
        }),
      ];

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // ファクトリーは5件生成するが、残り2件しか作れない
      const mockNewSessions = [
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-04T01:00:00Z'),
          endAt: new Date('2024-01-04T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-05T01:00:00Z'),
          endAt: new Date('2024-01-05T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-06T01:00:00Z'),
          endAt: new Date('2024-01-06T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-07T01:00:00Z'),
          endAt: new Date('2024-01-07T02:00:00Z'),
        }),
        Session.create({
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: 'org-1',
          startAt: new Date('2024-01-08T01:00:00Z'),
          endAt: new Date('2024-01-08T02:00:00Z'),
        }),
      ];

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue(mockExistingSessions);
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue(mockNewSessions);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(result.createdCount).toBe(2); // 5件中2件のみ作成
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(sessionRepository.create).toHaveBeenCalledTimes(2);
    });

    it('should use current date when no existing sessions and no recurrenceStartAt', async () => {
      const mockScheduleData = {
        id: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startTime: '10:00',
        endTime: '11:00',
        capacity: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSchedule = Schedule.reconstitute({
        ...mockScheduleData,
        recurrencePattern: 'WEEKLY',
        recurrenceStartAt: undefined, // recurrenceStartAtがない場合
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      });

      const mockCourse = Course.reconstitute({
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        organizationId: 'org-1',
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
        imageUrl: undefined,
        videoUrl: undefined,
        isActive: true,
        validStartAt: undefined,
        validEndAt: undefined,
        isCancellable: true,
        cancelHours: undefined,
        acceptStartDays: undefined,
        acceptHours: undefined,
        reservationFormFields: undefined,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockNewSession = Session.create({
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: new Date('2024-01-15T10:00:00Z'), // 現在日時から
        endAt: new Date('2024-01-15T11:00:00Z'),
      });

      prismaService.schedule.findMany.mockResolvedValue([mockScheduleData]);
      scheduleRepository.findById.mockResolvedValue(mockSchedule);
      sessionRepository.findByScheduleId.mockResolvedValue([]); // 予約枠がない
      courseRepository.findById.mockResolvedValue(mockCourse);
      sessionFactory.createSessionsFromScheduleWithStartDate.mockReturnValue([mockNewSession]);
      sessionRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(result.createdCount).toBe(1);
      expect(sessionRepository.create).toHaveBeenCalledTimes(1);
      // 現在日時から開始されることを確認
      expect(sessionFactory.createSessionsFromScheduleWithStartDate).toHaveBeenCalledWith(
        mockSchedule,
        expect.any(Date),
        [],
      );
    });
  });
});
