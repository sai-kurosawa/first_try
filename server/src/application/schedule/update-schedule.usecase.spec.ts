import { Test, TestingModule } from '@nestjs/testing';
import { UpdateScheduleUseCase } from './update-schedule.usecase';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { SessionFactory } from '../../domain/session/session.factory';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { Session } from '../../domain/session/session.entity';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('UpdateScheduleUseCase', () => {
  let useCase: UpdateScheduleUseCase;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let holidayRepository: jest.Mocked<HolidayRepository>;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let sessionFactory: jest.Mocked<SessionFactory>;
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
      findById: jest.fn(),
      update: jest.fn(),
    };

    const mockSessionRepository: Partial<SessionRepository> = {
      findByScheduleId: jest.fn(),
      delete: jest.fn(),
      create: jest.fn(),
    };

    const mockCourseRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
    };

    const mockHolidayRepository: Partial<HolidayRepository> = {
      findAllByOrganizationId: jest.fn().mockResolvedValue([[], 0]),
    };

    const mockReservationRepository: Partial<ReservationRepository> = {
      findBySessionId: jest.fn(),
    };

    const mockSessionFactory: Partial<SessionFactory> = {
      createSessionsFromSchedule: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateScheduleUseCase,
        { provide: SessionFactory, useValue: mockSessionFactory },
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: SESSION_REPOSITORY, useValue: mockSessionRepository },
        { provide: COURSE_REPOSITORY, useValue: mockCourseRepository },
        { provide: HOLIDAY_REPOSITORY, useValue: mockHolidayRepository },
        { provide: RESERVATION_REPOSITORY, useValue: mockReservationRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<UpdateScheduleUseCase>(UpdateScheduleUseCase);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    holidayRepository = module.get(HOLIDAY_REPOSITORY);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    sessionFactory = module.get(SessionFactory);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
    sessionFactory.createSessionsFromSchedule.mockReturnValue([]);
    reservationRepository.findBySessionId.mockResolvedValue([]);
  });

  it('should update a schedule', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const dto = { startTime: '09:00' };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    scheduleRepository.update.mockResolvedValue();
    sessionRepository.findByScheduleId.mockResolvedValue([]);
    courseRepository.findById.mockResolvedValue({
      id: schedule.courseId,
      basePrice: 3000,
    } as any);

    const result = await useCase.execute(schedule.id, dto, user);

    expect(scheduleRepository.findById).toHaveBeenCalledWith(schedule.id);
    expect(scheduleRepository.update).toHaveBeenCalled();
    expect(result.startTime).toBe('09:00');
  });

  it('should throw NotFoundException when schedule not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', {}, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.update).not.toHaveBeenCalled();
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
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, {}, user)).rejects.toThrow(ForbiddenException);
    expect(scheduleRepository.update).not.toHaveBeenCalled();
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
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, {}, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.update).not.toHaveBeenCalled();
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
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, {}, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.update).not.toHaveBeenCalled();
  });

  it('should update optional date fields', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const now = new Date();
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const dto = {
      startTime: '11:00',
      endTime: '12:00',
      recurrenceEndAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    scheduleRepository.update.mockResolvedValue();
    sessionRepository.findByScheduleId.mockResolvedValue([]);
    courseRepository.findById.mockResolvedValue({ id: 'course-1', basePrice: 3000 } as any);
    sessionFactory.createSessionsFromSchedule.mockReturnValue([]);

    const result = await useCase.execute(schedule.id, dto, user);

    expect(result.startTime).toBe(dto.startTime);
    expect(result.endTime).toBe(dto.endTime);
    expect(result.recurrenceEndAt?.getTime()).toBe(dto.recurrenceEndAt.getTime());
  });

  it('should handle sessions with reservations (skip deletion)', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const futureSession = Session.create({
      scheduleId: schedule.id,
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureDate,
      endAt: new Date(futureDate.getTime() + 60 * 60 * 1000),
      isActive: true,
    });

    const reservation = Reservation.reconstitute({
      id: 'reservation-1',
      sessionId: futureSession.id,
      customerId: 'customer-1',
      name: 'Test',
      email: 'test@example.com',
      phone: '090-1234-5678',
      notes: '',
      isOptIn: true,
      scheduleId: schedule.id,
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      participantCount: 1,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    scheduleRepository.update.mockResolvedValue();
    sessionRepository.findByScheduleId.mockResolvedValue([futureSession]);
    reservationRepository.findBySessionId.mockResolvedValue([reservation]);
    courseRepository.findById.mockResolvedValue({
      id: 'course-1',
      basePrice: 3000,
    } as any);
    sessionFactory.createSessionsFromSchedule.mockReturnValue([]);

    await useCase.execute(schedule.id, { endTime: '12:00' }, user);

    expect(sessionRepository.delete).not.toHaveBeenCalled();
  });

  it('should handle past sessions (skip deletion)', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const pastSession = Session.create({
      scheduleId: schedule.id,
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: pastDate,
      endAt: new Date(pastDate.getTime() + 60 * 60 * 1000),
      isActive: true,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    scheduleRepository.update.mockResolvedValue();
    sessionRepository.findByScheduleId.mockResolvedValue([pastSession]);
    courseRepository.findById.mockResolvedValue({
      id: 'course-1',
      basePrice: 3000,
    } as any);
    sessionFactory.createSessionsFromSchedule.mockReturnValue([]);

    await useCase.execute(schedule.id, { endTime: '12:00' }, user);

    expect(sessionRepository.delete).not.toHaveBeenCalled();
  });

  it('should handle when course is null', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    scheduleRepository.update.mockResolvedValue();
    sessionRepository.findByScheduleId.mockResolvedValue([]);
    courseRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(schedule.id, { endTime: '12:00' }, user);

    expect(scheduleRepository.update).toHaveBeenCalled();
    expect(result.endTime).toBe('12:00');
    expect(sessionFactory.createSessionsFromSchedule).not.toHaveBeenCalled();
  });

  it('should skip deletion of inactive sessions', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const inactiveSession = Session.reconstitute({
      id: 'inactive-session',
      scheduleId: schedule.id,
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureDate,
      endAt: new Date(futureDate.getTime() + 60 * 60 * 1000),
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    scheduleRepository.update.mockResolvedValue();
    sessionRepository.findByScheduleId.mockResolvedValue([inactiveSession]);
    courseRepository.findById.mockResolvedValue({
      id: 'course-1',
      basePrice: 3000,
    } as any);
    sessionFactory.createSessionsFromSchedule.mockReturnValue([]);

    await useCase.execute(schedule.id, { endTime: '12:00' }, user);

    expect(sessionRepository.delete).not.toHaveBeenCalled();
    expect(reservationRepository.findBySessionId).not.toHaveBeenCalled();
  });

  it('should skip creating duplicate sessions', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const existingSession = Session.create({
      scheduleId: schedule.id,
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureDate,
      endAt: new Date(futureDate.getTime() + 60 * 60 * 1000),
      isActive: true,
    });

    const newSession = Session.create({
      scheduleId: schedule.id,
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureDate,
      endAt: new Date(futureDate.getTime() + 60 * 60 * 1000),
      isActive: true,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    scheduleRepository.update.mockResolvedValue();
    sessionRepository.findByScheduleId
      .mockResolvedValueOnce([existingSession])
      .mockResolvedValueOnce([existingSession]);
    courseRepository.findById.mockResolvedValue({
      id: 'course-1',
      basePrice: 3000,
    } as any);
    sessionFactory.createSessionsFromSchedule.mockReturnValue([newSession]);

    await useCase.execute(schedule.id, { endTime: '12:00' }, user);

    expect(sessionRepository.create).not.toHaveBeenCalled();
  });
});
