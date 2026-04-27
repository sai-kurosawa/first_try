import { Test, TestingModule } from '@nestjs/testing';
import { CreateReservationMemoUseCase } from './create-reservation-memo.usecase';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('CreateReservationMemoUseCase', () => {
  let useCase: CreateReservationMemoUseCase;
  let reservationMemoRepository: jest.Mocked<ReservationMemoRepository>;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';
  const mockReservationId = 'reservation-123';
  const mockEmployeeId = 'employee-123';

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = [mockStoreId],
    isOwner = false,
  ): UserContext => ({
    employeeId: mockEmployeeId,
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
    const mockReservationMemoRepository: jest.Mocked<ReservationMemoRepository> = {
      create: jest.fn(),
      findById: jest.fn(),
      findByReservationId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockReservationRepository: jest.Mocked<ReservationRepository> = {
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

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateReservationMemoUseCase,
        {
          provide: RESERVATION_MEMO_REPOSITORY,
          useValue: mockReservationMemoRepository,
        },
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockReservationRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<CreateReservationMemoUseCase>(CreateReservationMemoUseCase);
    reservationMemoRepository = module.get(RESERVATION_MEMO_REPOSITORY);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should create a reservation memo successfully', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto = {
      reservationId: mockReservationId,
      content: 'Test memo content',
    };

    const mockReservation = Reservation.reconstitute(baseReservationProps);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(mockReservation);
    reservationMemoRepository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(reservationRepository.findById).toHaveBeenCalledWith(mockReservationId);
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.reservationId).toBe(mockReservationId);
    expect(result.createdBy).toBe(mockEmployeeId);
    expect(result.content).toBe(dto.content);
  });

  it('should throw NotFoundException when reservation not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto = {
      reservationId: mockReservationId,
      content: 'Test memo content',
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(reservationRepository.findById).toHaveBeenCalledWith(mockReservationId);
    expect(reservationMemoRepository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto = {
      reservationId: mockReservationId,
      content: 'Test memo content',
    };

    const mockReservation = Reservation.reconstitute({
      ...baseReservationProps,
      organizationId: 'different-org',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(reservationMemoRepository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const dto = {
      reservationId: mockReservationId,
      content: 'Test memo content',
    };

    const mockReservation = Reservation.reconstitute(baseReservationProps);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(reservationMemoRepository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation storeId is not in storeIds', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto = {
      reservationId: mockReservationId,
      content: 'Test memo content',
    };

    const mockReservation = Reservation.reconstitute({
      ...baseReservationProps,
      storeId: 'different-store',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
    expect(reservationMemoRepository.create).not.toHaveBeenCalled();
  });
});
