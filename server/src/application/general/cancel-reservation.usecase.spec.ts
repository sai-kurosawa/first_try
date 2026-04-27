import { Test, TestingModule } from '@nestjs/testing';
import { CancelReservationUseCase } from './cancel-reservation.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { CourseRepository, COURSE_REPOSITORY } from '../../domain/course/course.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { Session } from '../../domain/session/session.entity';
import { Course } from '../../domain/course/course.entity';
import {
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';

describe('CancelReservationUseCase', () => {
  let useCase: CancelReservationUseCase;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;
  let reservationDomainService: jest.Mocked<ReservationDomainService>;

  const organizationId = 'org-123';
  const storeId = 'store-123';
  const organizationCode = 'org-code';
  const storeCode = 'store-code';
  const reservationId = 'reservation-123';
  const confirmationCode = 'ABC123';
  const sessionId = 'session-123';

  const mockReservation = Reservation.reconstitute({
    id: reservationId,
    sessionId,
    customerId: 'customer-123',
    name: '山田太郎',
    email: 'yamada@example.com',
    phone: '090-1234-5678',
    notes: 'テスト備考',
    isOptIn: true,
    scheduleId: 'schedule-123',
    courseId: 'course-123',
    storeId: 'store-123',
    organizationId,
    participantCount: 2,
    status: ReservationStatus.NEW,
    confirmationCode,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockSession = Session.reconstitute({
    id: sessionId,
    scheduleId: 'schedule-123',
    courseId: 'course-123',
    storeId: 'store-123',
    organizationId,
    startAt: new Date('2024-01-15T10:00:00Z'),
    endAt: new Date('2024-01-15T11:00:00Z'),
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockSessionWithDetails = {
    session: mockSession,
    courseName: 'ヨガクラス',
    courseId: 'course-123',
    storeName: '本店',
    storeId: 'store-123',
  };

  const mockCourseProps = {
    id: 'course-123',
    name: 'ヨガクラス',
    description: 'テスト説明',
    categoryId: 'category-123',
    storeId: 'store-123',
    organizationId,
    capacity: 10,
    duration: 60,
    basePrice: 5000,
    isActive: true,
    isCancellable: true,
    cancelHours: 24,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const mockCourse = Course.reconstitute(mockCourseProps);

  beforeEach(async () => {
    const mockReservationRepository: jest.Mocked<ReservationRepository> = {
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

    const mockCourseRepository: jest.Mocked<CourseRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: organizationId,
      code: organizationCode,
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: storeId,
      code: storeCode,
      name: 'Test Store',
      organizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockStore),
      findById: jest.fn().mockResolvedValue(mockStore),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockReservationDomainService: jest.Mocked<ReservationDomainService> = {
      createReservation: jest.fn(),
      sendConfirmationEmail: jest.fn(),
      createReservationWithCustomer: jest.fn(),
      sendManualEmail: jest.fn(),
      sendCancelEmail: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CancelReservationUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockReservationRepository,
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
          provide: ORGANIZATION_REPOSITORY,
          useValue: mockOrganizationRepository,
        },
        {
          provide: STORE_REPOSITORY,
          useValue: mockStoreRepository,
        },
        {
          provide: ReservationDomainService,
          useValue: mockReservationDomainService,
        },
      ],
    }).compile();

    useCase = module.get<CancelReservationUseCase>(CancelReservationUseCase);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
    reservationDomainService = module.get(ReservationDomainService);
  });

  it('should cancel a reservation', async () => {
    // 予約枠開始時刻の25時間前（キャンセル期間内）
    const futureSession = Session.reconstitute({
      id: sessionId,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      storeId: 'store-123',
      organizationId,
      startAt: new Date(Date.now() + 25 * 60 * 60 * 1000), // 25時間後
      endAt: new Date('2024-01-15T11:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const futureSessionWithDetails = {
      ...mockSessionWithDetails,
      session: futureSession,
    };

    reservationRepository.findById.mockResolvedValue(mockReservation);
    reservationRepository.update.mockResolvedValue();
    sessionRepository.findByIdWithDetails.mockResolvedValue(futureSessionWithDetails);
    courseRepository.findById.mockResolvedValue(mockCourse);
    reservationDomainService.sendCancelEmail.mockResolvedValue();

    const result = await useCase.execute(
      reservationId,
      confirmationCode,
      organizationCode,
      storeCode,
    );

    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(sessionId);
    expect(courseRepository.findById).toHaveBeenCalledWith('course-123');
    expect(reservationRepository.update).toHaveBeenCalled();
    expect(storeRepository.findById).toHaveBeenCalledWith(storeId);
    expect(reservationDomainService.sendCancelEmail).toHaveBeenCalled();
    expect(result.id).toBe(reservationId);
    expect(result.status).toBe(ReservationStatus.CANCELLED);
    expect(result.name).toBe('山田太郎');
    expect(result.email).toBe('yamada@example.com');
    expect(result.courseName).toBe('ヨガクラス');
    expect(result.storeName).toBe('本店');

    // キャンセルされた予約がupdateに渡されていることを確認
    const updateCall = reservationRepository.update.mock.calls[0][0];
    expect(updateCall.status).toBe(ReservationStatus.CANCELLED);
  });

  it('should throw NotFoundException when reservation not found', async () => {
    reservationRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(reservationRepository.update).not.toHaveBeenCalled();
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to another organization', async () => {
    const otherOrgReservation = Reservation.reconstitute({
      ...mockReservation,
      organizationId: 'other-org-123',
    });
    reservationRepository.findById.mockResolvedValue(otherOrgReservation);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(reservationRepository.update).not.toHaveBeenCalled();
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to another store', async () => {
    const otherStoreReservation = Reservation.reconstitute({
      ...mockReservation,
      storeId: 'other-store-123',
    });
    reservationRepository.findById.mockResolvedValue(otherStoreReservation);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(reservationRepository.update).not.toHaveBeenCalled();
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw UnauthorizedException when confirmation code is invalid', async () => {
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(
      useCase.execute(reservationId, 'INVALID', organizationCode, storeCode),
    ).rejects.toThrow(UnauthorizedException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(reservationRepository.update).not.toHaveBeenCalled();
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when reservation is already cancelled', async () => {
    const cancelledReservation = Reservation.reconstitute({
      ...mockReservation,
      status: ReservationStatus.CANCELLED,
    });
    reservationRepository.findById.mockResolvedValue(cancelledReservation);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(BadRequestException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(reservationRepository.update).not.toHaveBeenCalled();
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when session not found', async () => {
    reservationRepository.findById.mockResolvedValue(mockReservation);
    sessionRepository.findByIdWithDetails.mockResolvedValue(null);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(sessionId);
    expect(courseRepository.findById).not.toHaveBeenCalled();
    expect(reservationRepository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when course not found', async () => {
    reservationRepository.findById.mockResolvedValue(mockReservation);
    sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
    courseRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(sessionId);
    expect(courseRepository.findById).toHaveBeenCalledWith('course-123');
    expect(reservationRepository.update).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when course is not cancellable', async () => {
    const nonCancellableCourse = Course.reconstitute({
      ...mockCourseProps,
      isCancellable: false,
    });

    reservationRepository.findById.mockResolvedValue(mockReservation);
    sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
    courseRepository.findById.mockResolvedValue(nonCancellableCourse);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(BadRequestException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(sessionId);
    expect(courseRepository.findById).toHaveBeenCalledWith('course-123');
    expect(reservationRepository.update).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when cancellation deadline has passed', async () => {
    // 予約枠開始時刻の23時間前（キャンセル期間外、cancelHours=24の場合）
    const pastSession = Session.reconstitute({
      id: sessionId,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      storeId: 'store-123',
      organizationId,
      startAt: new Date(Date.now() + 23 * 60 * 60 * 1000), // 23時間後
      endAt: new Date('2024-01-15T11:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const pastSessionWithDetails = {
      ...mockSessionWithDetails,
      session: pastSession,
    };

    reservationRepository.findById.mockResolvedValue(mockReservation);
    sessionRepository.findByIdWithDetails.mockResolvedValue(pastSessionWithDetails);
    courseRepository.findById.mockResolvedValue(mockCourse);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(BadRequestException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(sessionId);
    expect(courseRepository.findById).toHaveBeenCalledWith('course-123');
    expect(reservationRepository.update).not.toHaveBeenCalled();
  });

  it('should allow cancellation when cancelHours is not set', async () => {
    // cancelHoursが設定されていない場合、キャンセル期間の制限なし
    const courseWithoutCancelHours = Course.reconstitute({
      ...mockCourseProps,
      cancelHours: undefined,
    });

    // 予約枠開始時刻の1時間前でもキャンセル可能
    const nearSession = Session.reconstitute({
      id: sessionId,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      storeId: 'store-123',
      organizationId,
      startAt: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1時間後
      endAt: new Date('2024-01-15T11:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const nearSessionWithDetails = {
      ...mockSessionWithDetails,
      session: nearSession,
    };

    reservationRepository.findById.mockResolvedValue(mockReservation);
    reservationRepository.update.mockResolvedValue();
    sessionRepository.findByIdWithDetails.mockResolvedValue(nearSessionWithDetails);
    courseRepository.findById.mockResolvedValue(courseWithoutCancelHours);
    reservationDomainService.sendCancelEmail.mockResolvedValue();

    const result = await useCase.execute(
      reservationId,
      confirmationCode,
      organizationCode,
      storeCode,
    );

    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(sessionId);
    expect(courseRepository.findById).toHaveBeenCalledWith('course-123');
    expect(reservationRepository.update).toHaveBeenCalled();
    expect(storeRepository.findById).toHaveBeenCalledWith(storeId);
    expect(reservationDomainService.sendCancelEmail).toHaveBeenCalled();
    expect(result.status).toBe(ReservationStatus.CANCELLED);
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(
      useCase.execute(reservationId, confirmationCode, 'non-existent', storeCode),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrganization = Organization.reconstitute({
      id: organizationId,
      code: organizationCode,
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findByCode.mockResolvedValue(inactiveOrganization);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(ForbiddenException);
    expect(reservationRepository.findById).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when store not found', async () => {
    storeRepository.findByCode.mockResolvedValue(null);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, 'non-existent'),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const inactiveStore = Store.reconstitute({
      id: storeId,
      code: storeCode,
      name: 'Test Store',
      organizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeRepository.findByCode.mockResolvedValue(inactiveStore);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationCode, storeCode),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).not.toHaveBeenCalled();
  });
});
