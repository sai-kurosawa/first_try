import { Test, TestingModule } from '@nestjs/testing';
import { SendReservationEmailUseCase } from './send-reservation-email.usecase';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';
import { NotFoundException } from '@nestjs/common';
import { SendReservationEmailDto } from './dto/reservation-email.dto';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';

describe('SendReservationEmailUseCase', () => {
  let useCase: SendReservationEmailUseCase;
  let reservationDomainService: jest.Mocked<ReservationDomainService>;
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
    employeeId: 'employee-1',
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
    const mockReservationDomainService = {
      sendManualEmail: jest.fn(),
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
        SendReservationEmailUseCase,
        {
          provide: ReservationDomainService,
          useValue: mockReservationDomainService,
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

    useCase = module.get<SendReservationEmailUseCase>(SendReservationEmailUseCase);
    reservationDomainService = module.get(ReservationDomainService);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should send email successfully', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto: SendReservationEmailDto = {
      reservationId: mockReservationId,
      to: 'customer@example.com',
      title: 'Test Subject',
      body: 'Test Body',
      mailTemplateId: 'template-123',
    };

    const reservation = Reservation.reconstitute(baseReservationProps);
    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationDomainService.sendManualEmail.mockResolvedValue(undefined);

    await useCase.execute(dto, user);

    expect(reservationRepository.findById).toHaveBeenCalledWith(mockReservationId);
    expect(reservationDomainService.sendManualEmail).toHaveBeenCalledWith({
      reservationId: dto.reservationId,
      to: dto.to,
      title: dto.title,
      body: dto.body,
      mailTemplateId: dto.mailTemplateId,
    });
  });

  it('should send email without mailTemplateId', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto: SendReservationEmailDto = {
      reservationId: mockReservationId,
      to: 'customer@example.com',
      title: 'Test Subject',
      body: 'Test Body',
    };

    const reservation = Reservation.reconstitute(baseReservationProps);
    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    reservationDomainService.sendManualEmail.mockResolvedValue(undefined);

    await useCase.execute(dto, user);

    expect(reservationDomainService.sendManualEmail).toHaveBeenCalledWith({
      reservationId: dto.reservationId,
      to: dto.to,
      title: dto.title,
      body: dto.body,
      mailTemplateId: undefined,
    });
  });

  it('should throw NotFoundException when reservation not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto: SendReservationEmailDto = {
      reservationId: 'non-existent',
      to: 'customer@example.com',
      title: 'Test Subject',
      body: 'Test Body',
    };

    reservationRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when reservation belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto: SendReservationEmailDto = {
      reservationId: mockReservationId,
      to: 'customer@example.com',
      title: 'Test Subject',
      body: 'Test Body',
    };

    const reservation = Reservation.reconstitute({
      ...baseReservationProps,
      organizationId: 'other-org',
    });
    reservationRepository.findById.mockResolvedValue(reservation);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when store not accessible', async () => {
    const user = createUserContext(mockOrganizationId, ['other-store']);
    const dto: SendReservationEmailDto = {
      reservationId: mockReservationId,
      to: 'customer@example.com',
      title: 'Test Subject',
      body: 'Test Body',
    };

    const reservation = Reservation.reconstitute(baseReservationProps);
    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['other-store']);

    await expect(useCase.execute(dto, user)).rejects.toThrow(NotFoundException);
  });

  it('should rethrow other errors', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const dto: SendReservationEmailDto = {
      reservationId: mockReservationId,
      to: 'customer@example.com',
      title: 'Test Subject',
      body: 'Test Body',
    };

    const reservation = Reservation.reconstitute(baseReservationProps);
    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    const otherError = new Error('Other error');
    reservationDomainService.sendManualEmail.mockRejectedValue(otherError);

    await expect(useCase.execute(dto, user)).rejects.toThrow('Other error');
  });
});
