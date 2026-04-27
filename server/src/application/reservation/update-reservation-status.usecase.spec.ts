import { Test, TestingModule } from '@nestjs/testing';
import { UpdateReservationStatusUseCase } from './update-reservation-status.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('UpdateReservationStatusUseCase', () => {
  let useCase: UpdateReservationStatusUseCase;
  let repository: jest.Mocked<ReservationRepository>;
  let reservationMemoRepository: jest.Mocked<ReservationMemoRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';
  const mockReservationId = 'reservation-123';
  const mockEmployeeId = 'employee-123';

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = [mockStoreId],
    isOwner = false,
    employeeId = mockEmployeeId,
  ): UserContext => ({
    employeeId,
    email: 'test@example.com',
    organizationId,
    storeIds,
    isOwner,
  });

  const baseReservationProps = {
    id: mockReservationId,
    sessionId: 'session-123',
    customerId: 'customer-123',
    name: '山田太郎',
    email: 'yamada@example.com',
    phone: '090-1234-5678',
    notes: 'テスト備考',
    isOptIn: true,
    scheduleId: 'schedule-123',
    courseId: 'course-123',
    storeId: mockStoreId,
    organizationId: mockOrganizationId,
    participantCount: 2,
    status: ReservationStatus.NEW,
    confirmationCode: 'ABC123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository: jest.Mocked<ReservationRepository> = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findBySessionId: jest.fn(),
      findByScheduleId: jest.fn(),
      findByCustomerId: jest.fn(),
      countBySessionId: jest.fn(),
      countBySessionIds: jest.fn(),
      save: jest.fn(),
    };

    const mockReservationMemoRepository: jest.Mocked<ReservationMemoRepository> = {
      create: jest.fn(),
      findById: jest.fn(),
      findByReservationId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateReservationStatusUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: RESERVATION_MEMO_REPOSITORY,
          useValue: mockReservationMemoRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<UpdateReservationStatusUseCase>(UpdateReservationStatusUseCase);
    repository = module.get(RESERVATION_REPOSITORY);
    reservationMemoRepository = module.get(RESERVATION_MEMO_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should update reservation status to CANCELLED', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { status: ReservationStatus.CANCELLED };
    const result = await useCase.execute(mockReservationId, dto, user);

    expect(repository.findById).toHaveBeenCalledWith(mockReservationId);
    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.status).toBe(ReservationStatus.CANCELLED);
    expect(result.id).toBe(mockReservationId);
  });

  it('should throw NotFoundException when reservation not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    repository.findById.mockResolvedValue(null);

    const dto = { status: ReservationStatus.CANCELLED };

    await expect(useCase.execute(mockReservationId, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const existingReservation = Reservation.reconstitute(baseReservationProps);
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    const dto = { status: ReservationStatus.CANCELLED };

    await expect(useCase.execute(mockReservationId, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to another organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      organizationId: 'other-org',
    });
    repository.findById.mockResolvedValue(existingReservation);

    const dto = { status: ReservationStatus.CANCELLED };

    await expect(useCase.execute(mockReservationId, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to different store', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      storeId: 'other-store',
    });
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { status: ReservationStatus.CANCELLED };

    await expect(useCase.execute(mockReservationId, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should update reservation status to COMPLETED', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { status: ReservationStatus.COMPLETED };
    const result = await useCase.execute(mockReservationId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.status).toBe(ReservationStatus.COMPLETED);
  });

  it('should update reservation status to NO_SHOW', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { status: ReservationStatus.NO_SHOW };
    const result = await useCase.execute(mockReservationId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.status).toBe(ReservationStatus.NO_SHOW);
  });

  it('should update reservation status to NEW', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      status: ReservationStatus.CANCELLED,
    });

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { status: ReservationStatus.NEW };
    const result = await useCase.execute(mockReservationId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.status).toBe(ReservationStatus.NEW);
  });

  it('should handle getStatusLabel default case for unknown status', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      status: 'UNKNOWN_STATUS' as ReservationStatus,
    });

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { status: ReservationStatus.NEW };
    const result = await useCase.execute(mockReservationId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.status).toBe(ReservationStatus.NEW);
    // メモの内容に変更前のステータス（UNKNOWN_STATUS）が含まれていることを確認
    expect(reservationMemoRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.stringContaining('変更前: UNKNOWN_STATUS'),
      }),
    );
  });

  it('should handle getStatusLabel default case for unknown new status', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { status: 'UNKNOWN_STATUS' as ReservationStatus };
    const result = await useCase.execute(mockReservationId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.status).toBe('UNKNOWN_STATUS');
    // メモの内容に変更後のステータス（UNKNOWN_STATUS）が含まれていることを確認
    expect(reservationMemoRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.stringContaining('UNKNOWN_STATUS'),
      }),
    );
  });
});
