import { Test, TestingModule } from '@nestjs/testing';
import { CreateReservationUseCase } from './create-reservation.usecase';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { Customer, CustomerStatus } from '../../domain/customer/customer.entity';
import { CreateReservationDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('CreateReservationUseCase', () => {
  let useCase: CreateReservationUseCase;
  let reservationDomainService: jest.Mocked<ReservationDomainService>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';
  const mockOrganizationCode = 'org-code';
  const mockStoreCode = 'store-code';

  beforeEach(async () => {
    const mockReservationDomainService = {
      createReservationWithCustomer: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: mockStoreCode,
      name: 'Test Store',
      organizationId: mockOrganizationId,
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
        CreateReservationUseCase,
        {
          provide: ReservationDomainService,
          useValue: mockReservationDomainService,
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

    useCase = module.get<CreateReservationUseCase>(CreateReservationUseCase);
    reservationDomainService = module.get(ReservationDomainService);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  const mockReservation = Reservation.reconstitute({
    id: 'reservation-1',
    sessionId: 'session-1',
    customerId: 'customer-1',
    name: '山田太郎',
    email: 'yamada@example.com',
    phone: '090-1234-5678',
    notes: 'テスト備考',
    isOptIn: true,
    scheduleId: 'schedule-1',
    courseId: 'course-1',
    storeId: 'store-1',
    organizationId: mockOrganizationId,
    participantCount: 2,
    status: ReservationStatus.NEW,
    confirmationCode: 'ABC123',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  it('should create a reservation with new customer', async () => {
    const dto: CreateReservationDto = {
      sessionId: 'session-1',
      participantCount: 2,
      customerName: '山田太郎',
      customerEmail: 'yamada@example.com',
      customerPhone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
    };

    const mockCustomer = Customer.reconstitute({
      id: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      organizationId: mockOrganizationId,
      storeId: 'store-1',
      phone: '090-1234-5678',
      status: CustomerStatus.NEW,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    reservationDomainService.createReservationWithCustomer.mockResolvedValue({
      reservation: mockReservation,
      customer: mockCustomer,
    });

    const result = await useCase.execute(mockOrganizationCode, mockStoreCode, dto);

    expect(reservationDomainService.createReservationWithCustomer).toHaveBeenCalledWith({
      organizationId: mockOrganizationId,
      sessionId: dto.sessionId,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      customerPhone: dto.customerPhone,
      notes: dto.notes,
      isOptIn: dto.isOptIn,
      participantCount: dto.participantCount,
      selectedOptions: undefined,
    });
    expect(result.reservationId).toBe(mockReservation.id);
    expect(result.confirmationCode).toBe(mockReservation.confirmationCode);
  });

  it('should throw NotFoundException when organization not found', async () => {
    const dto: CreateReservationDto = {
      sessionId: 'session-1',
      participantCount: 2,
      customerName: '山田太郎',
      customerEmail: 'yamada@example.com',
      customerPhone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
    };

    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', mockStoreCode, dto)).rejects.toThrow(
      NotFoundException,
    );
    expect(reservationDomainService.createReservationWithCustomer).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const dto: CreateReservationDto = {
      sessionId: 'session-1',
      participantCount: 2,
      customerName: '山田太郎',
      customerEmail: 'yamada@example.com',
      customerPhone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
    };

    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findByCode.mockResolvedValue(inactiveOrganization);

    await expect(useCase.execute(mockOrganizationCode, mockStoreCode, dto)).rejects.toThrow(
      ForbiddenException,
    );
    expect(reservationDomainService.createReservationWithCustomer).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when store not found', async () => {
    const dto: CreateReservationDto = {
      sessionId: 'session-1',
      participantCount: 2,
      customerName: '山田太郎',
      customerEmail: 'yamada@example.com',
      customerPhone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
    };

    storeRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute(mockOrganizationCode, 'non-existent', dto)).rejects.toThrow(
      NotFoundException,
    );
    expect(reservationDomainService.createReservationWithCustomer).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const dto: CreateReservationDto = {
      sessionId: 'session-1',
      participantCount: 2,
      customerName: '山田太郎',
      customerEmail: 'yamada@example.com',
      customerPhone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
    };

    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: mockStoreCode,
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeRepository.findByCode.mockResolvedValue(inactiveStore);

    await expect(useCase.execute(mockOrganizationCode, mockStoreCode, dto)).rejects.toThrow(
      NotFoundException,
    );
    expect(reservationDomainService.createReservationWithCustomer).not.toHaveBeenCalled();
  });
});
