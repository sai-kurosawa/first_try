import { Test, TestingModule } from '@nestjs/testing';
import { UpdateReservationUseCase } from './update-reservation.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { Customer, CustomerStatus } from '../../domain/customer/customer.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('UpdateReservationUseCase', () => {
  let useCase: UpdateReservationUseCase;
  let repository: jest.Mocked<ReservationRepository>;
  let reservationMemoRepository: jest.Mocked<ReservationMemoRepository>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const organizationId = 'org-123';
  const reservationId = 'reservation-123';
  const scheduleId = 'schedule-123';
  const courseId = 'course-123';
  const storeId = 'store-123';
  const employeeId = 'employee-123';

  const createUserContext = (
    orgId: string,
    storeIds: string[] = [storeId],
    isOwner = false,
    empId = employeeId,
  ): UserContext => ({
    employeeId: empId,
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

    const mockReservationMemoRepository: jest.Mocked<ReservationMemoRepository> = {
      create: jest.fn(),
      findById: jest.fn(),
      findByReservationId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockCustomerRepository: jest.Mocked<CustomerRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      existsBannedByEmail: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateReservationUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: RESERVATION_MEMO_REPOSITORY,
          useValue: mockReservationMemoRepository,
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

    useCase = module.get<UpdateReservationUseCase>(UpdateReservationUseCase);
    repository = module.get(RESERVATION_REPOSITORY);
    reservationMemoRepository = module.get(RESERVATION_MEMO_REPOSITORY);
    customerRepository = module.get(CUSTOMER_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should update a reservation participantCount', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const dto = {
      participantCount: 5,
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(repository.findById).toHaveBeenCalledWith(reservationId);
    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.participantCount).toBe(dto.participantCount);
    expect(result.status).toBe(ReservationStatus.NEW);
  });

  it('should update a reservation status', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const dto = {
      status: ReservationStatus.CANCELLED,
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(repository.findById).toHaveBeenCalledWith(reservationId);
    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).toHaveBeenCalled();
    expect(result.status).toBe(ReservationStatus.CANCELLED);
  });

  it('should throw NotFoundException when reservation not found', async () => {
    const user = createUserContext(organizationId, [storeId]);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, { participantCount: 3 }, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    const existingReservation = Reservation.reconstitute(baseReservationProps);
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(reservationId, { participantCount: 3 }, user)).rejects.toThrow(
      NotFoundException,
    );
    expect(reservationMemoRepository.create).not.toHaveBeenCalled();
  });

  it('should not create memo when no changes are made', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const dto = {
      participantCount: 2, // 同じ値
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await useCase.execute(reservationId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).not.toHaveBeenCalled();
  });

  it('should update customer when name, email, or phone is changed', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const existingCustomer = Customer.reconstitute({
      id: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      status: CustomerStatus.NEW,
      organizationId,
      storeId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      name: '新しい名前',
      email: 'new@example.com',
      phone: '090-9999-9999',
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    customerRepository.findById.mockResolvedValue(existingCustomer);
    customerRepository.save.mockResolvedValue(
      Customer.reconstitute({
        ...existingCustomer,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        updatedAt: new Date(),
      }),
    );
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(customerRepository.findById).toHaveBeenCalledWith(existingReservation.customerId);
    expect(customerRepository.save).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.email).toBe(dto.email);
    expect(result.phone).toBe(dto.phone);
  });

  it('should create memo when name is updated', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const existingCustomer = Customer.reconstitute({
      id: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      status: CustomerStatus.NEW,
      organizationId,
      storeId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      name: '新しい名前',
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    customerRepository.findById.mockResolvedValue(existingCustomer);
    customerRepository.save.mockResolvedValue(
      Customer.reconstitute({
        ...existingCustomer,
        name: dto.name,
        updatedAt: new Date(),
      }),
    );
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(customerRepository.findById).toHaveBeenCalledWith(existingReservation.customerId);
    expect(customerRepository.save).toHaveBeenCalled();
    expect(result.name).toBe('新しい名前');
    expect(reservationMemoRepository.create).toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to another organization', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      organizationId: 'other-org',
    });
    repository.findById.mockResolvedValue(existingReservation);

    await expect(useCase.execute(reservationId, { participantCount: 3 }, user)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when reservation belongs to different store', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      storeId: 'other-store',
    });
    repository.findById.mockResolvedValue(existingReservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await expect(useCase.execute(reservationId, { participantCount: 3 }, user)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should create memo when email is updated', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const existingCustomer = Customer.reconstitute({
      id: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      status: CustomerStatus.NEW,
      organizationId,
      storeId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      email: 'new-email@example.com',
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    customerRepository.findById.mockResolvedValue(existingCustomer);
    customerRepository.save.mockResolvedValue(
      Customer.reconstitute({
        ...existingCustomer,
        email: dto.email,
        updatedAt: new Date(),
      }),
    );
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(customerRepository.findById).toHaveBeenCalledWith(existingReservation.customerId);
    expect(customerRepository.save).toHaveBeenCalled();
    expect(result.email).toBe('new-email@example.com');
    expect(reservationMemoRepository.create).toHaveBeenCalled();
  });

  it('should create memo when phone is updated', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const existingCustomer = Customer.reconstitute({
      id: 'customer-1',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      status: CustomerStatus.NEW,
      organizationId,
      storeId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dto = {
      phone: '090-9999-9999',
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    customerRepository.findById.mockResolvedValue(existingCustomer);
    customerRepository.save.mockResolvedValue(
      Customer.reconstitute({
        ...existingCustomer,
        phone: dto.phone,
        updatedAt: new Date(),
      }),
    );
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(customerRepository.findById).toHaveBeenCalledWith(existingReservation.customerId);
    expect(customerRepository.save).toHaveBeenCalled();
    expect(result.phone).toBe('090-9999-9999');
    expect(reservationMemoRepository.create).toHaveBeenCalled();
  });

  it('should create memo when notes is updated', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const dto = {
      notes: '新しい備考',
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(result.notes).toBe('新しい備考');
    expect(reservationMemoRepository.create).toHaveBeenCalled();
  });

  it('should create memo when isOptIn is updated', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const dto = {
      isOptIn: false,
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(result.isOptIn).toBe(false);
    expect(reservationMemoRepository.create).toHaveBeenCalled();
  });

  it('should create memo when selectedOptions is updated', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const dto = {
      selectedOptions: { specialRequest: '新しい要望' },
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(result.selectedOptions).toEqual({ specialRequest: '新しい要望' });
    expect(reservationMemoRepository.create).toHaveBeenCalled();
  });

  it('should create memo with multiple changes', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute(baseReservationProps);

    const dto = {
      participantCount: 5,
      name: '新しい名前',
      email: 'new-email@example.com',
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await useCase.execute(reservationId, dto, user);

    expect(reservationMemoRepository.create).toHaveBeenCalled();
    const memoContent = reservationMemoRepository.create.mock.calls[0][0].content;
    expect(memoContent).toContain('参加人数');
    expect(memoContent).toContain('氏名');
    expect(memoContent).toContain('メール');
  });

  it('should not create memo when selectedOptions is the same', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      selectedOptions: { option1: 'value1' },
    });

    const dto = {
      selectedOptions: { option1: 'value1' },
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await useCase.execute(reservationId, dto, user);

    expect(repository.update).toHaveBeenCalled();
    expect(reservationMemoRepository.create).not.toHaveBeenCalled();
  });

  it('should handle reservation with null values', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const existingReservation = Reservation.reconstitute({
      ...baseReservationProps,
      phone: undefined,
      notes: undefined,
      selectedOptions: undefined,
    });

    const dto = {
      phone: '090-9999-9999',
      notes: '新しい備考',
    };

    repository.findById.mockResolvedValue(existingReservation);
    repository.update.mockResolvedValue();
    reservationMemoRepository.create.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    const result = await useCase.execute(reservationId, dto, user);

    expect(result.phone).toBe('090-9999-9999');
    expect(result.notes).toBe('新しい備考');
    expect(reservationMemoRepository.create).toHaveBeenCalled();
  });
});
