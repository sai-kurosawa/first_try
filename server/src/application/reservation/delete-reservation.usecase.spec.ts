import { Test, TestingModule } from '@nestjs/testing';
import { DeleteReservationUseCase } from './delete-reservation.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('DeleteReservationUseCase', () => {
  let useCase: DeleteReservationUseCase;
  let repository: jest.Mocked<ReservationRepository>;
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

  const baseReservationProps = {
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
  };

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

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteReservationUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<DeleteReservationUseCase>(DeleteReservationUseCase);
    repository = module.get(RESERVATION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should delete a reservation', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);
    repository.findById.mockResolvedValue(existingReservation);
    repository.delete.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await useCase.execute(reservationId, user);

    expect(repository.findById).toHaveBeenCalledWith(reservationId);
    expect(repository.delete).toHaveBeenCalledWith(reservationId);
  });

  it('should throw NotFoundException when reservation not found', async () => {
    const user = createUserContext(organizationId, [storeId]);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when reservation belongs to another organization', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      organizationId: 'other-org',
    });
    repository.findById.mockResolvedValue(existingReservation);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    const existingReservation = Reservation.reconstitute(baseReservationProps);
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to different store', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      storeId: 'other-store',
    });
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await expect(useCase.execute(reservationId, user)).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });
});
