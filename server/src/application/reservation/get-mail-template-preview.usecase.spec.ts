import { Test, TestingModule } from '@nestjs/testing';
import { GetMailTemplatePreviewUseCase } from './get-mail-template-preview.usecase';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  MAIL_TEMPLATE_REPOSITORY,
  MailTemplateRepository,
} from '../../domain/mail-template/mail-template.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { Course } from '../../domain/course/course.entity';
import { Session } from '../../domain/session/session.entity';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('GetMailTemplatePreviewUseCase', () => {
  let useCase: GetMailTemplatePreviewUseCase;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let mailTemplateRepository: jest.Mocked<MailTemplateRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const organizationId = 'org-123';
  const reservationId = 'reservation-123';
  const mailTemplateId = 'template-123';
  const scheduleId = 'schedule-123';
  const courseId = 'course-123';
  const customerId = 'customer-123';
  const sessionId = 'session-123';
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

    const mockMailTemplateRepository: jest.Mocked<MailTemplateRepository> = {
      create: jest.fn(),
      createMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findAllByStoreId: jest.fn(),
      findByNameAndOrganizationId: jest.fn(),
      findByNameAndStoreId: jest.fn(),
    };

    const mockCourseRepository: jest.Mocked<CourseRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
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

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findByCode: jest.fn(),
    };

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetMailTemplatePreviewUseCase,
        {
          provide: RESERVATION_REPOSITORY,
          useValue: mockReservationRepository,
        },
        {
          provide: MAIL_TEMPLATE_REPOSITORY,
          useValue: mockMailTemplateRepository,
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
          provide: STORE_REPOSITORY,
          useValue: mockStoreRepository,
        },
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: mockOrganizationRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<GetMailTemplatePreviewUseCase>(GetMailTemplatePreviewUseCase);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    mailTemplateRepository = module.get(MAIL_TEMPLATE_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  const baseReservationProps = {
    id: reservationId,
    sessionId,
    customerId,
    name: 'Test Customer',
    email: 'test@example.com',
    phone: '090-1234-5678',
    notes: 'Test notes',
    isOptIn: true,
    scheduleId,
    courseId,
    storeId,
    organizationId,
    participantCount: 2,
    status: ReservationStatus.NEW,
    confirmationCode: 'CONF-123',
    selectedOptions: undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('should get mail template preview', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute(baseReservationProps);

    const template = MailTemplate.reconstitute({
      id: mailTemplateId,
      name: 'Test Template',
      titleTemplate: 'Hello {{customerName}}',
      bodyTemplate: 'Your reservation for {{courseName}} on {{reservationDate}}',
      organizationId,
      storeId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const course = Course.reconstitute({
      id: courseId,
      name: 'Test Course',
      description: 'Test Description',
      categoryId: 'category-123',
      storeId,
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const startTime = new Date('2024-01-15T14:00:00Z');
    const endTime = new Date('2024-01-15T16:00:00Z');
    const session = Session.reconstitute({
      id: sessionId,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      startAt: startTime,
      endAt: endTime,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const store = Store.reconstitute({
      id: storeId,
      code: 'ST001',
      name: 'Test Store',
      organizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const organization = {
      id: organizationId,
      code: 'org1',
      name: 'Test Organization',
      isActive: true,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    reservationRepository.findById.mockResolvedValue(reservation);
    mailTemplateRepository.findById.mockResolvedValue(template);
    courseRepository.findById.mockResolvedValue(course);
    sessionRepository.findById.mockResolvedValue(session);
    storeRepository.findById.mockResolvedValue(store);
    organizationRepository.findById.mockResolvedValue(organization as any);

    const result = await useCase.execute(reservationId, mailTemplateId, user);

    expect(result.title).toBe('Hello Test Customer');
    expect(result.body).toContain('Test Course');
    expect(result.body).toContain('2024年01月15日');
  });

  it('should throw NotFoundException when reservation is null', async () => {
    const user = createUserContext(organizationId, [storeId]);
    reservationRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when reservation belongs to another organization', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute({
      ...baseReservationProps,
      organizationId: 'other-org',
    });
    reservationRepository.findById.mockResolvedValue(reservation);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    const reservation = Reservation.reconstitute(baseReservationProps);
    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when reservation belongs to different store', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute({
      ...baseReservationProps,
      storeId: 'other-store',
    });
    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when mail template is null', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute(baseReservationProps);
    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    mailTemplateRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when mail template belongs to another organization', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute(baseReservationProps);
    const template = MailTemplate.reconstitute({
      id: mailTemplateId,
      name: 'Test Template',
      titleTemplate: 'Hello {{customerName}}',
      bodyTemplate: 'Your reservation for {{courseName}}',
      organizationId: 'other-org',
      storeId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    mailTemplateRepository.findById.mockResolvedValue(template);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when course is null', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute(baseReservationProps);
    const template = MailTemplate.reconstitute({
      id: mailTemplateId,
      name: 'Test Template',
      titleTemplate: 'Hello {{customerName}}',
      bodyTemplate: 'Your reservation for {{courseName}}',
      organizationId,
      storeId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    mailTemplateRepository.findById.mockResolvedValue(template);
    courseRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when session is null', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute(baseReservationProps);
    const template = MailTemplate.reconstitute({
      id: mailTemplateId,
      name: 'Test Template',
      titleTemplate: 'Hello {{customerName}}',
      bodyTemplate: 'Your reservation for {{courseName}}',
      organizationId,
      storeId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const course = Course.reconstitute({
      id: courseId,
      name: 'Test Course',
      description: 'Test Description',
      categoryId: 'category-123',
      storeId,
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    mailTemplateRepository.findById.mockResolvedValue(template);
    courseRepository.findById.mockResolvedValue(course);
    sessionRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store is null', async () => {
    const user = createUserContext(organizationId, [storeId]);
    const reservation = Reservation.reconstitute(baseReservationProps);
    const template = MailTemplate.reconstitute({
      id: mailTemplateId,
      name: 'Test Template',
      titleTemplate: 'Hello {{customerName}}',
      bodyTemplate: 'Your reservation for {{courseName}}',
      organizationId,
      storeId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const course = Course.reconstitute({
      id: courseId,
      name: 'Test Course',
      description: 'Test Description',
      categoryId: 'category-123',
      storeId,
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const session = Session.reconstitute({
      id: sessionId,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      startAt: new Date('2024-01-15T14:00:00Z'),
      endAt: new Date('2024-01-15T16:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    reservationRepository.findById.mockResolvedValue(reservation);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([storeId]);
    mailTemplateRepository.findById.mockResolvedValue(template);
    courseRepository.findById.mockResolvedValue(course);
    sessionRepository.findById.mockResolvedValue(session);
    storeRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(reservationId, mailTemplateId, user)).rejects.toThrow(
      NotFoundException,
    );
  });
});
