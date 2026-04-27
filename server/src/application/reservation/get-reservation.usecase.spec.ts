import { Test, TestingModule } from '@nestjs/testing';
import { GetReservationUseCase } from './get-reservation.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  ReservationEmailHistoryRepository,
  RESERVATION_EMAIL_HISTORY_REPOSITORY,
} from '../../domain/reservation-email-history/reservation-email-history.repository';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import {
  ReservationEmailHistory,
  EmailDirection,
} from '../../domain/reservation-email-history/reservation-email-history.entity';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';
import { Course } from '../../domain/course/course.entity';
import { Session } from '../../domain/session/session.entity';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';

describe('GetReservationUseCase', () => {
  let useCase: GetReservationUseCase;
  let repository: jest.Mocked<ReservationRepository>;
  let emailHistoryRepository: jest.Mocked<ReservationEmailHistoryRepository>;
  let memoRepository: jest.Mocked<ReservationMemoRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const organizationId = 'org-123';
  const reservationId = 'reservation-123';
  const scheduleId = 'schedule-123';
  const courseId = 'course-123';
  const storeId = 'store-123';

  const createUserContext = (
    orgId: string,
    storeIds: string[] = [storeId],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'employee-1',
    email: 'test@example.com',
    organizationId: orgId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockRepository: jest.Mocked<ReservationRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findBySessionId: jest.fn(),
      findByScheduleId: jest.fn(),
      findByCustomerId: jest.fn(),
      countBySessionId: jest.fn(),
      countBySessionIds: jest.fn(),
      save: jest.fn(),
    };

    const mockEmailHistoryRepository: jest.Mocked<ReservationEmailHistoryRepository> = {
      create: jest.fn(),
      findByReservationId: jest.fn(),
    };

    const mockMemoRepository: jest.Mocked<ReservationMemoRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findByReservationId: jest.fn(),
    };

    const mockCourseRepository: jest.Mocked<CourseRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
    };

    const mockSessionRepository: jest.Mocked<SessionRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findByIdWithDetails: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findAllWithDetails: jest.fn(),
      findByScheduleId: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findByCode: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const mockCustomerRepository: jest.Mocked<CustomerRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      existsBannedByEmail: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetReservationUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: RESERVATION_EMAIL_HISTORY_REPOSITORY,
          useValue: mockEmailHistoryRepository,
        },
        {
          provide: RESERVATION_MEMO_REPOSITORY,
          useValue: mockMemoRepository,
        },
        {
          provide: COURSE_REPOSITORY,
          useValue: mockCourseRepository,
        },
        {
          provide: SESSION_REPOSITORY,
          useValue: mockSessionRepository,
        },
        {
          provide: STORE_REPOSITORY,
          useValue: mockStoreRepository,
        },
        {
          provide: CUSTOMER_REPOSITORY,
          useValue: mockCustomerRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<GetReservationUseCase>(GetReservationUseCase);
    repository = module.get(RESERVATION_REPOSITORY);
    emailHistoryRepository = module.get(RESERVATION_EMAIL_HISTORY_REPOSITORY);
    memoRepository = module.get(RESERVATION_MEMO_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
    customerRepository = module.get(CUSTOMER_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should get a reservation', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      id: reservationId,
      sessionId: 'session-1',
      customerId: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    emailHistoryRepository.findByReservationId.mockResolvedValue([]);
    memoRepository.findByReservationId.mockResolvedValue([]);
    courseRepository.findById.mockResolvedValue(null);
    sessionRepository.findById.mockResolvedValue(null);
    storeRepository.findById.mockResolvedValue(null);
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(reservationId, user);

    expect(repository.findById).toHaveBeenCalledWith(reservationId);
    expect(result.id).toBe(reservationId);
    expect(result.name).toBe('山田太郎');
    expect(result.email).toBe('yamada@example.com');
    expect(result.notes).toBe('テスト備考');
    expect(result.isOptIn).toBe(true);
  });

  it('should get a reservation with email histories and memos', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      id: reservationId,
      sessionId: 'session-1',
      customerId: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const emailHistory = ReservationEmailHistory.reconstitute({
      id: 'history-1',
      reservationId,
      mailTemplateId: 'template-1',
      storeId: 'store-123',
      organizationId: 'org-123',
      direction: EmailDirection.SENT,
      sentAt: new Date(),
      title: 'Test Email',
      content: 'Test Content',
      fromEmail: 'from@example.com',
      toEmail: 'to@example.com',
      messageId: 'msg-123',
      inReplyTo: 'msg-122',
      references: 'msg-121',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const memo = ReservationMemo.create({
      reservationId,
      createdBy: 'user-1',
      storeId: 'store-123',
      organizationId: 'org-123',
      content: 'Test memo',
    });

    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    emailHistoryRepository.findByReservationId.mockResolvedValue([emailHistory]);
    memoRepository.findByReservationId.mockResolvedValue([memo]);
    courseRepository.findById.mockResolvedValue(null);
    sessionRepository.findById.mockResolvedValue(null);
    storeRepository.findById.mockResolvedValue(null);
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(reservationId, user);

    expect(result.mailHistories).toHaveLength(1);
    expect(result.memos).toHaveLength(1);
    expect(result.name).toBe('山田太郎');
  });

  it('should throw NotFoundException when reservation not found', async () => {
    const user = createUserContext(organizationId, [storeId]);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when reservation belongs to another organization', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      id: reservationId,
      sessionId: 'session-1',
      customerId: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      scheduleId,
      courseId,
      storeId,
      organizationId: 'other-org',
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repository.findById.mockResolvedValue(existingReservation);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    const existingReservation = Reservation.reconstitute({
      id: reservationId,
      sessionId: 'session-1',
      customerId: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when reservation belongs to different store', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      id: reservationId,
      sessionId: 'session-1',
      customerId: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      scheduleId,
      courseId,
      storeId: 'other-store',
      organizationId,
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
  });

  it('should get a reservation with course, session, and store information', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      id: reservationId,
      sessionId: 'session-1',
      customerId: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const course = Course.reconstitute({
      id: courseId,
      name: 'Test Course',
      description: 'Test Description',
      categoryId: 'category-1',
      storeId,
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const session = Session.reconstitute({
      id: 'session-1',
      scheduleId,
      courseId,
      storeId,
      organizationId,
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const store = Store.reconstitute({
      id: storeId,
      code: 'ST001',
      name: 'Test Store',
      organizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    emailHistoryRepository.findByReservationId.mockResolvedValue([]);
    memoRepository.findByReservationId.mockResolvedValue([]);
    courseRepository.findById.mockResolvedValue(course);
    sessionRepository.findById.mockResolvedValue(session);
    storeRepository.findById.mockResolvedValue(store);
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(reservationId, user);

    expect(result.courseName).toBe('Test Course');
    expect(result.storeName).toBe('Test Store');
    expect(result.sessionStartAt).toEqual(new Date('2024-01-01T10:00:00Z'));
    expect(result.sessionEndAt).toEqual(new Date('2024-01-01T11:00:00Z'));
  });
});
