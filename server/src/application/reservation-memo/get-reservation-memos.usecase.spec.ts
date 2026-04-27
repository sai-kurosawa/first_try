import { Test, TestingModule } from '@nestjs/testing';
import { GetReservationMemosUseCase } from './get-reservation-memos.usecase';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('GetReservationMemosUseCase', () => {
  let useCase: GetReservationMemosUseCase;
  let reservationMemoRepository: jest.Mocked<ReservationMemoRepository>;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';
  const mockReservationId = 'reservation-123';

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
        GetReservationMemosUseCase,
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

    useCase = module.get<GetReservationMemosUseCase>(GetReservationMemosUseCase);
    reservationMemoRepository = module.get(RESERVATION_MEMO_REPOSITORY);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should get reservation memos successfully', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const mockReservation = Reservation.reconstitute(baseReservationProps);

    const mockMemos = [
      ReservationMemo.create({
        reservationId: mockReservationId,
        createdBy: 'employee-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: 'Memo 1',
      }),
      ReservationMemo.create({
        reservationId: mockReservationId,
        createdBy: 'employee-2',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: 'Memo 2',
      }),
    ];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(mockReservation);
    reservationMemoRepository.findByReservationId.mockResolvedValue(mockMemos);

    const result = await useCase.execute(mockReservationId, user);

    expect(reservationRepository.findById).toHaveBeenCalledWith(mockReservationId);
    expect(reservationMemoRepository.findByReservationId).toHaveBeenCalledWith(mockReservationId);
    expect(result).toHaveLength(2);
    expect(result[0].content).toBe('Memo 1');
    expect(result[1].content).toBe('Memo 2');
  });

  it('should return empty array when no memos found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const mockReservation = Reservation.reconstitute(baseReservationProps);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(mockReservation);
    reservationMemoRepository.findByReservationId.mockResolvedValue([]);

    const result = await useCase.execute(mockReservationId, user);

    expect(result).toEqual([]);
  });

  it('should throw NotFoundException when reservation not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(mockReservationId, user)).rejects.toThrow(NotFoundException);
    expect(reservationMemoRepository.findByReservationId).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const mockReservation = Reservation.reconstitute({
      ...baseReservationProps,
      organizationId: 'different-org',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(useCase.execute(mockReservationId, user)).rejects.toThrow(NotFoundException);
    expect(reservationMemoRepository.findByReservationId).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const mockReservation = Reservation.reconstitute(baseReservationProps);

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(useCase.execute(mockReservationId, user)).rejects.toThrow(NotFoundException);
    expect(reservationMemoRepository.findByReservationId).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation storeId is not in storeIds', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const mockReservation = Reservation.reconstitute({
      ...baseReservationProps,
      storeId: 'different-store',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationRepository.findById.mockResolvedValue(mockReservation);

    await expect(useCase.execute(mockReservationId, user)).rejects.toThrow(NotFoundException);
    expect(reservationMemoRepository.findByReservationId).not.toHaveBeenCalled();
  });
});
