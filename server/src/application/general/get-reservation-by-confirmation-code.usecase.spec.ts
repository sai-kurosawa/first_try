import { Test, TestingModule } from '@nestjs/testing';
import { GetReservationByConfirmationCodeUseCase } from './get-reservation-by-confirmation-code.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { Session } from '../../domain/session/session.entity';
import { NotFoundException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';

describe('GetReservationByConfirmationCodeUseCase', () => {
  let useCase: GetReservationByConfirmationCodeUseCase;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;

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
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetReservationByConfirmationCodeUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockReservationRepository,
        },
        {
          provide: SESSION_REPOSITORY,
          useValue: mockSessionRepository,
        },
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: mockOrganizationRepository,
        },
        {
          provide: STORE_REPOSITORY,
          useValue: mockStoreRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetReservationByConfirmationCodeUseCase>(
      GetReservationByConfirmationCodeUseCase,
    );
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  it('should get a reservation by confirmation code', async () => {
    reservationRepository.findById.mockResolvedValue(mockReservation);
    sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);

    const result = await useCase.execute(
      reservationId,
      confirmationCode,
      organizationCode,
      storeCode,
    );

    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(sessionId);
    expect(result.id).toBe(reservationId);
    expect(result.name).toBe('山田太郎');
    expect(result.email).toBe('yamada@example.com');
    expect(result.confirmationCode).toBe(confirmationCode);
    expect(result.courseName).toBe('ヨガクラス');
    expect(result.storeName).toBe('本店');
    expect(result.status).toBe(ReservationStatus.NEW);
  });

  it('should throw NotFoundException when reservation not found', async () => {
    reservationRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationId, storeId),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to another organization', async () => {
    const otherOrgReservation = Reservation.reconstitute({
      ...mockReservation,
      organizationId: 'other-org-123',
    });
    reservationRepository.findById.mockResolvedValue(otherOrgReservation);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationId, storeId),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to another store', async () => {
    const otherStoreReservation = Reservation.reconstitute({
      ...mockReservation,
      storeId: 'other-store-123',
    });
    reservationRepository.findById.mockResolvedValue(otherStoreReservation);

    await expect(
      useCase.execute(reservationId, confirmationCode, organizationId, storeId),
    ).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
    expect(sessionRepository.findByIdWithDetails).not.toHaveBeenCalled();
  });

  it('should throw UnauthorizedException when confirmation code is invalid', async () => {
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(
      useCase.execute(reservationId, 'INVALID', organizationId, storeId),
    ).rejects.toThrow(UnauthorizedException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(reservationId);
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
