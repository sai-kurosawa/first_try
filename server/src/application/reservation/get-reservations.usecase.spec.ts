import { Test, TestingModule } from '@nestjs/testing';
import { GetReservationsUseCase } from './get-reservations.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
  ReservationFilter,
} from '../../domain/reservation/reservation.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { ForbiddenException } from '@nestjs/common';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';

describe('GetReservationsUseCase', () => {
  let useCase: GetReservationsUseCase;
  let repository: jest.Mocked<ReservationRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const organizationId = 'org-123';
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

  beforeEach(async () => {
    const mockRepository: jest.Mocked<ReservationRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findBySessionId: jest.fn(),
      findByCustomerId: jest.fn(),
      countBySessionId: jest.fn(),
      save: jest.fn(),
    } as any;

    const mockCourseRepository: jest.Mocked<CourseRepository> = {
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;

    const mockSessionRepository: jest.Mocked<SessionRepository> = {
      findById: jest.fn(),
      findByIdWithDetails: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findAllWithDetails: jest.fn(),
      findByScheduleId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const mockCustomerRepository: jest.Mocked<CustomerRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      existsBannedByEmail: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetReservationsUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: COURSE_REPOSITORY,
          useValue: mockCourseRepository,
        },
        {
          provide: SESSION_REPOSITORY,
          useValue: mockSessionRepository,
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

    useCase = module.get<GetReservationsUseCase>(GetReservationsUseCase);
    repository = module.get(RESERVATION_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    customerRepository = module.get(CUSTOMER_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should get all reservations for organization', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservations = [
      Reservation.reconstitute({
        id: 'reservation-1',
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: 'Customer 1',
        email: 'customer1@example.com',
        phone: '090-1111-1111',
        notes: 'Notes 1',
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
      }),
      Reservation.reconstitute({
        id: 'reservation-2',
        sessionId: 'session-2',
        customerId: 'customer-2',
        name: 'Customer 2',
        email: 'customer2@example.com',
        phone: '090-2222-2222',
        notes: 'Notes 2',
        isOptIn: false,
        scheduleId,
        courseId,
        storeId,
        organizationId,
        participantCount: 3,
        status: ReservationStatus.NEW,
        confirmationCode: 'DEF456',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    repository.findAllByOrganizationId.mockResolvedValue([reservations, 2]);
    courseRepository.findById.mockResolvedValue({ id: courseId, name: 'Test Course' } as any);
    sessionRepository.findById.mockImplementation((id) =>
      Promise.resolve({ id, startAt: new Date() } as any),
    );
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(user, {
      filter: { storeId },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      organizationId,
      expect.objectContaining({
        filter: expect.objectContaining({
          storeId,
        }),
      }),
    );
    expect(result.items).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.items[0].id).toBe('reservation-1');
    expect(result.items[0].name).toBe('Customer 1');
    expect(result.items[0].customerName).toBe('Customer 1');
    expect(result.items[1].id).toBe('reservation-2');
    expect(result.items[1].name).toBe('Customer 2');
  });

  it('should handle reservations with null course and session', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservations = [
      Reservation.reconstitute({
        id: 'reservation-1',
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: 'Customer 1',
        email: 'customer1@example.com',
        phone: '090-1111-1111',
        notes: 'Notes 1',
        isOptIn: true,
        scheduleId,
        courseId: 'non-existent-course',
        storeId,
        organizationId,
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    repository.findAllByOrganizationId.mockResolvedValue([reservations, 1]);
    courseRepository.findById.mockResolvedValue(null);
    sessionRepository.findById.mockResolvedValue(null);
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(user, {
      filter: { storeId },
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].courseName).toBeUndefined();
    expect(result.items[0].sessionStartAt).toBeUndefined();
    expect(result.items[0].sessionEndAt).toBeUndefined();
  });

  it('should handle params without filter', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservations = [
      Reservation.reconstitute({
        id: 'reservation-1',
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: 'Customer 1',
        email: 'customer1@example.com',
        phone: '090-1111-1111',
        notes: 'Notes 1',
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
      }),
    ];
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    repository.findAllByOrganizationId.mockResolvedValue([reservations, 1]);
    courseRepository.findById.mockResolvedValue({ id: courseId, name: 'Test Course' } as any);
    sessionRepository.findById.mockImplementation((id) =>
      Promise.resolve({ id, startAt: new Date() } as any),
    );
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(user, {
      skip: 0,
      take: 10,
      filter: { storeId },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      organizationId,
      expect.objectContaining({
        skip: 0,
        take: 10,
        filter: expect.objectContaining({
          storeId,
        }),
      }),
    );
    expect(result.items).toHaveLength(1);
  });

  it('should handle params with filter', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservations = [
      Reservation.reconstitute({
        id: 'reservation-1',
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: 'Customer 1',
        email: 'customer1@example.com',
        phone: '090-1111-1111',
        notes: 'Notes 1',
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
      }),
    ];
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    repository.findAllByOrganizationId.mockResolvedValue([reservations, 1]);
    courseRepository.findById.mockResolvedValue({ id: courseId, name: 'Test Course' } as any);
    sessionRepository.findById.mockImplementation((id) =>
      Promise.resolve({ id, startAt: new Date() } as any),
    );
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute(user, {
      skip: 0,
      take: 10,
      filter: { storeId, sessionId: 'session-1', status: ReservationStatus.NEW },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      organizationId,
      expect.objectContaining({
        skip: 0,
        take: 10,
        filter: expect.objectContaining({
          storeId,
          sessionId: 'session-1',
          status: ReservationStatus.NEW,
        }),
      }),
    );
    expect(result.items).toHaveLength(1);
  });

  it('should throw ForbiddenException when filterStoreId is not accessible', async () => {
    const user = createUserContext(organizationId, [storeId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await expect(
      useCase.execute(user, {
        filter: { storeId: 'other-store' },
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when effectiveStoreIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(
      useCase.execute(user, {
        filter: { storeId: storeId },
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
