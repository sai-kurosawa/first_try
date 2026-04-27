import { Test, TestingModule } from '@nestjs/testing';
import { CreateReservationUseCase } from './create-reservation.usecase';
import { ReservationStatus } from '../../domain/reservation/reservation.entity';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { Reservation } from '../../domain/reservation/reservation.entity';
import { Customer } from '../../domain/customer/customer.entity';

describe('CreateReservationUseCase', () => {
  let useCase: CreateReservationUseCase;
  let reservationDomainService: jest.Mocked<ReservationDomainService>;
  let reservationMemoRepository: jest.Mocked<ReservationMemoRepository>;

  beforeEach(async () => {
    const mockReservationDomainService = {
      createReservationWithCustomer: jest.fn(),
    };

    const mockReservationMemoRepository: jest.Mocked<ReservationMemoRepository> = {
      create: jest.fn(),
      findById: jest.fn(),
      findByReservationId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateReservationUseCase,
        {
          provide: ReservationDomainService,
          useValue: mockReservationDomainService,
        },
        {
          provide: RESERVATION_MEMO_REPOSITORY,
          useValue: mockReservationMemoRepository,
        },
      ],
    }).compile();

    useCase = module.get<CreateReservationUseCase>(CreateReservationUseCase);
    reservationDomainService = module.get(ReservationDomainService);
    reservationMemoRepository = module.get(RESERVATION_MEMO_REPOSITORY);
  });

  const mockReservation = Reservation.reconstitute({
    id: 'reservation-123',
    sessionId: 'session-123',
    customerId: 'customer-123',
    name: '山田太郎',
    email: 'yamada@example.com',
    phone: '090-1234-5678',
    notes: 'テスト備考',
    isOptIn: true,
    scheduleId: 'schedule-123',
    courseId: 'course-123',
    storeId: 'store-123',
    organizationId: 'org-123',
    participantCount: 2,
    status: ReservationStatus.NEW,
    confirmationCode: 'CONF123',
    selectedOptions: { option1: 'value1' },
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  it('should create a reservation successfully', async () => {
    const organizationId = 'org-123';
    const dto = {
      sessionId: 'session-123',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      participantCount: 2,
      selectedOptions: { option1: 'value1' },
    };

    const mockCustomer = Customer.create({
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      storeId: 'store-123',
      organizationId: 'org-123',
    });

    reservationDomainService.createReservationWithCustomer.mockResolvedValue({
      reservation: mockReservation,
      customer: mockCustomer,
    });
    reservationMemoRepository.create.mockResolvedValue();

    const employeeId = 'employee-123';
    const result = await useCase.execute(dto, organizationId, employeeId);

    expect(reservationDomainService.createReservationWithCustomer).toHaveBeenCalledWith({
      organizationId,
      sessionId: dto.sessionId,
      customerName: dto.name,
      customerEmail: dto.email,
      customerPhone: dto.phone,
      notes: dto.notes,
      isOptIn: dto.isOptIn,
      participantCount: dto.participantCount,
      selectedOptions: dto.selectedOptions,
    });
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.id).toBe(mockReservation.id);
    expect(result.status).toBe(ReservationStatus.NEW);
  });
});
