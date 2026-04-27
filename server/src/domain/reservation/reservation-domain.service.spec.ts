import { Test, TestingModule } from '@nestjs/testing';
import { ReservationDomainService } from './reservation-domain.service';
import { RESERVATION_REPOSITORY } from './reservation.repository';
import { SESSION_REPOSITORY } from '../session/session.repository';
import { COURSE_REPOSITORY } from '../course/course.repository';
import { CUSTOMER_REPOSITORY } from '../customer/customer.repository';
import { STORE_REPOSITORY } from '../store/store.repository';
import { MAIL_TEMPLATE_REPOSITORY } from '../mail-template/mail-template.repository';
import { RESERVATION_EMAIL_HISTORY_REPOSITORY } from '../reservation-email-history/reservation-email-history.repository';
import { MAIL_SERVICE } from '../mail/mail.service';
import { ORGANIZATION_REPOSITORY } from '../organization/organization.repository';
import { Session } from '../session/session.entity';
import {
  SessionNotFoundException,
  SessionNotBookableException,
  SessionCapacityExceededException,
} from './reservation.exception';
import { ReservationStatus, Reservation } from './reservation.entity';
import { MailTemplate } from '../mail-template/mail-template.entity';
import { Customer, CustomerStatus } from '../customer/customer.entity';
import { Course } from '../course/course.entity';
import { Organization } from '../organization/organization.entity';
import { Store } from '../store/store.entity';

describe('ReservationDomainService', () => {
  let service: ReservationDomainService;
  let reservationRepository: any;
  let sessionRepository: any;
  let courseRepository: any;
  let customerRepository: any;
  let storeRepository: any;
  let mailTemplateRepository: any;
  let emailHistoryRepository: any;
  let mailService: any;
  let organizationRepository: any;

  beforeEach(async () => {
    reservationRepository = {
      create: jest.fn(),
      countBySessionId: jest.fn(),
      findBySessionId: jest.fn(),
      findById: jest.fn(),
    };
    sessionRepository = {
      findById: jest.fn(),
      findByIdWithDetails: jest.fn(),
    };
    courseRepository = {
      findById: jest.fn(),
    };
    customerRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn(),
    };
    storeRepository = {
      findById: jest.fn(),
    };
    mailTemplateRepository = {
      findById: jest.fn(),
    };
    emailHistoryRepository = {
      create: jest.fn(),
    };
    mailService = {
      sendWithTemplate: jest.fn().mockResolvedValue({ messageId: 'msg-123' }),
      sendReservationConfirmation: jest.fn(),
    };
    organizationRepository = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationDomainService,
        { provide: RESERVATION_REPOSITORY, useValue: reservationRepository },
        { provide: SESSION_REPOSITORY, useValue: sessionRepository },
        { provide: COURSE_REPOSITORY, useValue: courseRepository },
        { provide: CUSTOMER_REPOSITORY, useValue: customerRepository },
        { provide: STORE_REPOSITORY, useValue: storeRepository },
        { provide: MAIL_TEMPLATE_REPOSITORY, useValue: mailTemplateRepository },
        { provide: RESERVATION_EMAIL_HISTORY_REPOSITORY, useValue: emailHistoryRepository },
        { provide: MAIL_SERVICE, useValue: mailService },
        { provide: ORGANIZATION_REPOSITORY, useValue: organizationRepository },
      ],
    }).compile();

    service = module.get<ReservationDomainService>(ReservationDomainService);
  });

  const mockSession = Session.reconstitute({
    id: 'session-123',
    scheduleId: 'schedule-123',
    courseId: 'course-123',
    storeId: 'store-123',
    organizationId: 'org-123',
    startAt: new Date(Date.now() + 1000000),
    endAt: new Date(Date.now() + 2000000),
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockCustomer = Customer.reconstitute({
    id: 'customer-123',
    name: '山田太郎',
    email: 'yamada@example.com',
    phone: '090-1234-5678',
    organizationId: 'org-123',
    storeId: 'store-123',
    status: CustomerStatus.NEW,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  describe('createReservation', () => {
    const mockCourse = Course.reconstitute({
      id: 'course-123',
      name: 'コースA',
      description: 'テスト説明',
      categoryId: 'category-123',
      storeId: 'store-123',
      organizationId: 'org-123',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    it('should create a reservation successfully', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      courseRepository.findById.mockResolvedValue(mockCourse);
      reservationRepository.countBySessionId.mockResolvedValue(0);
      customerRepository.findById.mockResolvedValue(mockCustomer);

      const result = await service.createReservation({
        sessionId: 'session-123',
        customerId: 'customer-123',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
      });

      expect(reservationRepository.create).toHaveBeenCalled();
      expect(result.status).toBe(ReservationStatus.NEW);
      expect(result.name).toBe(mockCustomer.name);
      expect(result.email).toBe(mockCustomer.email);
    });

    it('should log error if sendConfirmationEmail fails', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      reservationRepository.countBySessionId.mockResolvedValue(0);
      customerRepository.findById.mockResolvedValue(mockCustomer);

      // sendConfirmationEmail depends on courseRepository.findById
      const courseWithTemplate = Course.reconstitute({
        ...mockCourse,
        id: 'course-123',
        confirmationMailTemplateId: 'template-123',
      } as any);
      courseRepository.findById.mockResolvedValue(courseWithTemplate);
      mailTemplateRepository.findById.mockRejectedValue(new Error('Template error'));

      const loggerErrorSpy = jest.spyOn((service as any).logger, 'error');

      await service.createReservation({
        sessionId: 'session-123',
        customerId: 'customer-123',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
      });

      // Wait for async email sending catch block
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to send confirmation email'),
        expect.any(Error),
      );
    });

    it('should create a reservation with provided name and email without fetching customer', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      courseRepository.findById.mockResolvedValue(mockCourse);
      reservationRepository.countBySessionId.mockResolvedValue(0);

      const result = await service.createReservation({
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: 'Provided Name',
        email: 'provided@example.com',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
      });

      expect(customerRepository.findById).not.toHaveBeenCalled();
      expect(reservationRepository.create).toHaveBeenCalled();
      expect(result.name).toBe('Provided Name');
      expect(result.email).toBe('provided@example.com');
    });

    it('should fetch customer when name is provided but email is missing', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      courseRepository.findById.mockResolvedValue(mockCourse);
      reservationRepository.countBySessionId.mockResolvedValue(0);
      customerRepository.findById.mockResolvedValue(mockCustomer);

      const result = await service.createReservation({
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: 'Provided Name',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
      });

      expect(customerRepository.findById).toHaveBeenCalledWith('customer-123');
      expect(reservationRepository.create).toHaveBeenCalled();
      expect(result.name).toBe('Provided Name');
      expect(result.email).toBe(mockCustomer.email);
    });

    it('should fetch customer when email is provided but name is missing', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      courseRepository.findById.mockResolvedValue(mockCourse);
      reservationRepository.countBySessionId.mockResolvedValue(0);
      customerRepository.findById.mockResolvedValue(mockCustomer);

      const result = await service.createReservation({
        sessionId: 'session-123',
        customerId: 'customer-123',
        email: 'provided@example.com',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
      });

      expect(customerRepository.findById).toHaveBeenCalledWith('customer-123');
      expect(reservationRepository.create).toHaveBeenCalled();
      expect(result.name).toBe(mockCustomer.name);
      expect(result.email).toBe('provided@example.com');
    });

    it('should throw error if customer not found and name/email not provided', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      courseRepository.findById.mockResolvedValue(mockCourse);
      reservationRepository.countBySessionId.mockResolvedValue(0);
      customerRepository.findById.mockResolvedValue(null);

      await expect(
        service.createReservation({
          sessionId: 'session-123',
          customerId: 'customer-123',
          scheduleId: 'schedule-123',
          courseId: 'course-123',
          storeId: 'store-123',
          organizationId: 'org-123',
          participantCount: 2,
        }),
      ).rejects.toThrow('Customer not found');
    });

    it('should throw SessionNotFoundException if session not found', async () => {
      sessionRepository.findById.mockResolvedValue(null);

      await expect(
        service.createReservation({
          sessionId: 'invalid',
          customerId: 'customer-123',
          scheduleId: 'schedule-123',
          courseId: 'course-123',
          storeId: 'store-123',
          organizationId: 'org-123',
          participantCount: 1,
        }),
      ).rejects.toThrow(SessionNotFoundException);
    });

    it('should throw SessionNotBookableException if session is not bookable', async () => {
      const cancelledSession = Session.reconstitute({
        id: mockSession.id,
        scheduleId: mockSession.scheduleId,
        courseId: mockSession.courseId,
        storeId: mockSession.storeId,
        organizationId: mockSession.organizationId,
        startAt: mockSession.startAt,
        endAt: mockSession.endAt,
        isActive: false,
        createdAt: mockSession.createdAt,
        updatedAt: mockSession.updatedAt,
      });

      sessionRepository.findById.mockResolvedValue(cancelledSession);

      await expect(
        service.createReservation({
          sessionId: 'session-123',
          customerId: 'customer-123',
          scheduleId: 'schedule-123',
          courseId: 'course-123',
          storeId: 'store-123',
          organizationId: 'org-123',
          participantCount: 1,
        }),
      ).rejects.toThrow(SessionNotBookableException);
    });

    it('should throw SessionCapacityExceededException if capacity exceeded', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      courseRepository.findById.mockResolvedValue(mockCourse);
      reservationRepository.countBySessionId.mockResolvedValue(9);

      await expect(
        service.createReservation({
          sessionId: 'session-123',
          customerId: 'customer-123',
          scheduleId: 'schedule-123',
          courseId: 'course-123',
          storeId: 'store-123',
          organizationId: 'org-123',
          participantCount: 2, // 9 + 2 = 11 > 10
        }),
      ).rejects.toThrow(SessionCapacityExceededException);
    });

    it('should throw error if course not found', async () => {
      sessionRepository.findById.mockResolvedValue(mockSession);
      courseRepository.findById.mockResolvedValue(null);

      await expect(
        service.createReservation({
          sessionId: 'session-123',
          customerId: 'customer-123',
          scheduleId: 'schedule-123',
          courseId: 'course-123',
          storeId: 'store-123',
          organizationId: 'org-123',
          participantCount: 1,
        }),
      ).rejects.toThrow('Course not found');
    });
  });

  describe('sendManualEmail', () => {
    it('should send manual email and create history', async () => {
      const reservation = Reservation.reconstitute({
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: '山田太郎',
        email: 'customer@example.com',
        phone: '090-1234-5678',
        notes: undefined,
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        selectedOptions: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      reservationRepository.findById.mockResolvedValue(reservation);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.sendManualEmail({
        reservationId: 'reservation-123',
        to: 'customer@example.com',
        title: 'Test Subject',
        body: 'Test Body',
        mailTemplateId: 'template-123',
      });

      expect(reservationRepository.findById).toHaveBeenCalledWith('reservation-123');
      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        'Test Subject',
        'Test Body',
        { bcc: undefined, fromName: undefined },
      );
      expect(emailHistoryRepository.create).toHaveBeenCalled();
    });

    it('should throw error if reservation not found', async () => {
      reservationRepository.findById.mockResolvedValue(null);

      await expect(
        service.sendManualEmail({
          reservationId: 'non-existent',
          to: 'customer@example.com',
          title: 'Test Subject',
          body: 'Test Body',
        }),
      ).rejects.toThrow('Reservation not found');
    });

    it('should include store email in BCC when available', async () => {
      const reservation = Reservation.reconstitute({
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: '山田太郎',
        email: 'customer@example.com',
        phone: '090-1234-5678',
        notes: undefined,
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        selectedOptions: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const storeWithEmail = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        email: 'store@example.com',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      reservationRepository.findById.mockResolvedValue(reservation);
      storeRepository.findById.mockResolvedValue(storeWithEmail);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.sendManualEmail({
        reservationId: 'reservation-123',
        to: 'customer@example.com',
        title: 'Test Subject',
        body: 'Test Body',
        mailTemplateId: 'template-123',
      });

      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        'Test Subject',
        'Test Body',
        { bcc: ['store@example.com'], fromName: '店舗A' },
      );
    });
  });

  describe('sendConfirmationEmail', () => {
    it('should send confirmation email when template exists and is active', async () => {
      const reservation = Reservation.reconstitute({
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: '山田太郎',
        email: 'customer@example.com',
        phone: '090-1234-5678',
        notes: undefined,
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        selectedOptions: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: '{{customerName}}様',
        bodyTemplate: '{{courseName}}のご予約ありがとうございます',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });

      const course = {
        id: 'course-123',
        name: 'コースA',
        confirmationMailTemplateId: template.id,
      };

      const store = {
        id: 'store-123',
        name: '店舗A',
        emails: [],
      };

      const session = {
        id: 'session-123',
        startAt: new Date('2024-01-15T10:00:00Z'),
        endAt: new Date('2024-01-15T11:00:00Z'),
      };

      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      courseRepository.findById.mockResolvedValue(course as any);
      mailTemplateRepository.findById.mockResolvedValue(template);
      storeRepository.findById.mockResolvedValue(store as any);
      sessionRepository.findById.mockResolvedValue(session as any);
      organizationRepository.findById.mockResolvedValue(organization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.sendConfirmationEmail(reservation);

      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        '山田太郎様',
        'コースAのご予約ありがとうございます',
        { bcc: undefined, fromName: '店舗A' },
      );
      expect(emailHistoryRepository.create).toHaveBeenCalled();
    });

    it('should handle null organization in sendConfirmationEmail', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: '{{customerName}}様',
        bodyTemplate: '{{courseName}}のご予約ありがとうございます',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });
      const course = {
        id: 'course-123',
        name: 'コースA',
        confirmationMailTemplateId: template.id,
      };
      const store = {
        id: 'store-123',
        name: '店舗A',
        emails: [],
      };
      const session = {
        id: 'session-123',
        startAt: new Date('2024-01-15T10:00:00Z'),
        endAt: new Date('2024-01-15T11:00:00Z'),
      };

      courseRepository.findById.mockResolvedValue(course as any);
      mailTemplateRepository.findById.mockResolvedValue(template);
      storeRepository.findById.mockResolvedValue(store as any);
      sessionRepository.findById.mockResolvedValue(session as any);
      organizationRepository.findById.mockResolvedValue(null); // null organization
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.sendConfirmationEmail(reservation);

      expect(mailService.sendWithTemplate).toHaveBeenCalled();
      expect(emailHistoryRepository.create).toHaveBeenCalled();
    });

    it('should include store email in BCC when available in sendConfirmationEmail', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });
      const course = {
        id: 'course-123',
        name: 'コースA',
        confirmationMailTemplateId: template.id,
      };
      const storeWithEmail = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        email: 'store@example.com',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const session = {
        id: 'session-123',
        startAt: new Date('2024-01-15T10:00:00Z'),
        endAt: new Date('2024-01-15T11:00:00Z'),
      };
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      courseRepository.findById.mockResolvedValue(course as any);
      mailTemplateRepository.findById.mockResolvedValue(template);
      storeRepository.findById.mockResolvedValue(storeWithEmail);
      sessionRepository.findById.mockResolvedValue(session as any);
      organizationRepository.findById.mockResolvedValue(organization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.sendConfirmationEmail(reservation);

      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        expect.any(String),
        expect.any(String),
        { bcc: ['store@example.com'], fromName: '店舗A' },
      );
    });

    const baseReservationProps = {
      id: 'reservation-123',
      sessionId: 'session-123',
      customerId: 'customer-123',
      name: '山田太郎',
      email: 'customer@example.com',
      phone: '090-1234-5678',
      notes: undefined,
      isOptIn: false,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      storeId: 'store-123',
      organizationId: 'org-123',
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      selectedOptions: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should not send confirmation email if course not found', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      courseRepository.findById.mockResolvedValue(null);

      await service.sendConfirmationEmail(reservation);

      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should not send confirmation email if course has no confirmationMailTemplateId', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const course = { id: 'course-123', name: 'コースA', confirmationMailTemplateId: null };
      courseRepository.findById.mockResolvedValue(course as any);

      await service.sendConfirmationEmail(reservation);

      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should not send confirmation email if template not found', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const course = {
        id: 'course-123',
        name: 'コースA',
        confirmationMailTemplateId: 'template-123',
      };
      courseRepository.findById.mockResolvedValue(course as any);
      mailTemplateRepository.findById.mockResolvedValue(null);

      await service.sendConfirmationEmail(reservation);

      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should not send confirmation email if template is inactive', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: false,
      });
      const course = { id: 'course-123', name: 'コースA', confirmationMailTemplateId: template.id };
      courseRepository.findById.mockResolvedValue(course as any);
      mailTemplateRepository.findById.mockResolvedValue(template);

      await service.sendConfirmationEmail(reservation);

      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should log warning and not send email if store or session not found', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });
      const course = { id: 'course-123', name: 'コースA', confirmationMailTemplateId: template.id };

      courseRepository.findById.mockResolvedValue(course as any);
      mailTemplateRepository.findById.mockResolvedValue(template);
      storeRepository.findById.mockResolvedValue(null); // Missing store
      sessionRepository.findById.mockResolvedValue(mockSession);

      const loggerWarnSpy = jest.spyOn((service as any).logger, 'warn');

      await service.sendConfirmationEmail(reservation);

      expect(loggerWarnSpy).toHaveBeenCalledWith(
        `Could not find required entities to send email for reservation ${reservation.id}`,
      );
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('createReservationWithCustomer', () => {
    const futureSessionStartTime = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7日後
    const mockSessionWithDetails = {
      session: Session.reconstitute({
        id: 'session-123',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        startAt: futureSessionStartTime,
        endAt: new Date(futureSessionStartTime.getTime() + 60 * 60 * 1000),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      courseId: 'course-123',
      storeId: 'store-123',
      storeName: '店舗A',
      courseName: 'コースA',
    };

    const mockActiveCourseProps = {
      id: 'course-123',
      name: 'コースA',
      description: 'テスト説明',
      categoryId: 'category-123',
      storeId: 'store-123',
      organizationId: 'org-123',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      isActive: true,
      publishStartDate: undefined,
      publishEndDate: undefined,
      acceptStartDays: undefined,
      acceptHours: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const mockActiveCourse = Course.reconstitute(mockActiveCourseProps);

    it('should create reservation with new customer', async () => {
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(null);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      customerRepository.save.mockImplementation((customer: any) => Promise.resolve(customer));
      reservationRepository.create.mockResolvedValue(undefined);
      courseRepository.findById.mockResolvedValue(mockActiveCourse);
      storeRepository.findById.mockResolvedValue(mockStore);

      const result = await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerName: '山田太郎',
        customerEmail: 'yamada@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 2,
        notes: 'テスト備考',
        isOptIn: true,
      });

      expect(customerRepository.findByEmail).toHaveBeenCalledWith('yamada@example.com', 'org-123');
      expect(customerRepository.save).toHaveBeenCalled();
      expect(reservationRepository.create).toHaveBeenCalled();
      expect(result.reservation.name).toBe('山田太郎');
      expect(result.reservation.email).toBe('yamada@example.com');
      expect(result.reservation.notes).toBe('テスト備考');
      expect(result.reservation.isOptIn).toBe(true);
      expect(mailService.sendReservationConfirmation).toHaveBeenCalled();
    });

    it('should use customerEmail as customer name when customerName is not provided', async () => {
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(null);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      customerRepository.save.mockImplementation((customer: any) => Promise.resolve(customer));
      reservationRepository.create.mockResolvedValue(undefined);
      courseRepository.findById.mockResolvedValue(mockActiveCourse);
      storeRepository.findById.mockResolvedValue(mockStore);

      const result = await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerEmail: 'yamada@example.com',
        participantCount: 1,
      });

      // Customer name should fallback to email
      const savedCustomer = customerRepository.save.mock.calls[0][0];
      expect(savedCustomer.name).toBe('yamada@example.com');
      expect(result.reservation.name).toBeUndefined();
    });

    it('should pass new form fields (birthDate, referralSource, purpose) to reservation', async () => {
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(null);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      customerRepository.save.mockImplementation((customer: any) => Promise.resolve(customer));
      reservationRepository.create.mockResolvedValue(undefined);
      courseRepository.findById.mockResolvedValue(mockActiveCourse);
      storeRepository.findById.mockResolvedValue(mockStore);

      const result = await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerName: 'テスト太郎',
        customerEmail: 'test@example.com',
        customerNameKana: 'テストタロウ',
        customerGender: '男性',
        customerBirthDate: '1990-05-15',
        referralSource: 'Google検索',
        referralSourceOther: undefined,
        purpose: 'ダイエット・減量',
        purposeOther: undefined,
        participantCount: 1,
      });

      expect(result.reservation.nameKana).toBe('テストタロウ');
      expect(result.reservation.gender).toBe('男性');
      expect(result.reservation.birthDate).toEqual(new Date('1990-05-15'));
      expect(result.reservation.referralSource).toBe('Google検索');
      expect(result.reservation.purpose).toBe('ダイエット・減量');
    });

    it('should send confirmation email with empty name when reservation name is undefined', async () => {
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(null);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      customerRepository.save.mockImplementation((customer: any) => Promise.resolve(customer));
      reservationRepository.create.mockResolvedValue(undefined);
      courseRepository.findById.mockResolvedValue(mockActiveCourse);
      storeRepository.findById.mockResolvedValue(mockStore);

      await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerEmail: 'noname@example.com',
        participantCount: 1,
      });

      // Wait for async email
      await new Promise((resolve) => setTimeout(resolve, 100));

      // sendReservationConfirmation should be called with empty string for name
      expect(mailService.sendReservationConfirmation).toHaveBeenCalledWith(
        'noname@example.com',
        '', // name || '' should be ''
        expect.any(String),
        expect.any(String),
        expect.any(Date),
        expect.any(Date),
        expect.any(Date),
        1,
        expect.any(Object),
      );
    });

    it('should send confirmation email with empty name when template is inactive and name is undefined', async () => {
      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: false,
      });
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const courseWithInactiveTemplate = Course.reconstitute({
        ...mockActiveCourseProps,
        confirmationMailTemplateId: template.id,
      });

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(null);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      customerRepository.save.mockImplementation((customer: any) => Promise.resolve(customer));
      reservationRepository.create.mockResolvedValue(undefined);
      courseRepository.findById.mockResolvedValue(courseWithInactiveTemplate);
      storeRepository.findById.mockResolvedValue(mockStore);
      mailTemplateRepository.findById.mockResolvedValue(template);
      mailService.sendReservationConfirmation.mockResolvedValue(undefined);

      await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerEmail: 'noname2@example.com',
        participantCount: 1,
      });

      // Wait for async email
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mailService.sendReservationConfirmation).toHaveBeenCalledWith(
        'noname2@example.com',
        '', // name || '' should be ''
        expect.any(String),
        expect.any(String),
        expect.any(Date),
        expect.any(Date),
        expect.any(Date),
        1,
        expect.any(Object),
      );
    });

    it('should log error if sendConfirmationEmailExtended fails', async () => {
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(mockCustomer);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      reservationRepository.create.mockResolvedValue(undefined);

      // sendConfirmationEmailExtended depends on courseRepository.findById
      const courseWithTemplate = Course.reconstitute({
        ...mockActiveCourseProps,
        confirmationMailTemplateId: 'template-123',
      });
      courseRepository.findById.mockResolvedValue(courseWithTemplate);
      storeRepository.findById.mockResolvedValue(mockStore);
      mailTemplateRepository.findById.mockRejectedValue(new Error('Extended template error'));

      const loggerErrorSpy = jest.spyOn((service as any).logger, 'error');

      await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerName: '山田太郎',
        customerEmail: 'yamada@example.com',
        participantCount: 1,
      });

      // Wait for async email sending catch block
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to send confirmation email'),
        expect.any(Error),
      );
    });

    it('should create reservation with existing customer', async () => {
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(mockCustomer);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      reservationRepository.create.mockResolvedValue(undefined);
      courseRepository.findById.mockResolvedValue(mockActiveCourse);
      storeRepository.findById.mockResolvedValue(mockStore); // No template, so fallback email

      const result = await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerName: '山田太郎',
        customerEmail: 'yamada@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 2,
      });

      expect(customerRepository.findByEmail).toHaveBeenCalledWith('yamada@example.com', 'org-123');
      expect(customerRepository.save).not.toHaveBeenCalled(); // Customer already exists
      expect(reservationRepository.create).toHaveBeenCalled();
      expect(result.reservation.name).toBe('山田太郎');
      expect(result.reservation.email).toBe('yamada@example.com');
      expect(mailService.sendReservationConfirmation).toHaveBeenCalled();
    });

    it('should throw error if session not found or belongs to another organization', async () => {
      sessionRepository.findByIdWithDetails.mockResolvedValue(null);

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'invalid-session',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('Session not found');

      sessionRepository.findByIdWithDetails.mockResolvedValue({
        session: { ...mockSession, organizationId: 'other-org' },
        courseId: 'course-123',
        storeId: 'store-123',
        storeName: '店舗A',
        courseName: 'コースA',
      });

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('Session not found');
    });

    it('should throw error if session is cancelled', async () => {
      const cancelledSession = Session.reconstitute({
        id: mockSessionWithDetails.session.id,
        scheduleId: mockSessionWithDetails.session.scheduleId,
        courseId: mockSessionWithDetails.session.courseId,
        storeId: mockSessionWithDetails.session.storeId,
        organizationId: mockSessionWithDetails.session.organizationId,
        startAt: mockSessionWithDetails.session.startAt,
        endAt: mockSessionWithDetails.session.endAt,
        isActive: false,
        createdAt: mockSessionWithDetails.session.createdAt,
        updatedAt: mockSessionWithDetails.session.updatedAt,
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue({
        ...mockSessionWithDetails,
        session: cancelledSession,
      });

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('This session is not active');
    });

    it('should throw error if session has already started', async () => {
      const startedSession = Session.reconstitute({
        id: mockSessionWithDetails.session.id,
        scheduleId: mockSessionWithDetails.session.scheduleId,
        courseId: mockSessionWithDetails.session.courseId,
        storeId: mockSessionWithDetails.session.storeId,
        organizationId: mockSessionWithDetails.session.organizationId,
        startAt: new Date(Date.now() - 1000000),
        endAt: mockSessionWithDetails.session.endAt,
        isActive: mockSessionWithDetails.session.isActive,
        createdAt: mockSessionWithDetails.session.createdAt,
        updatedAt: mockSessionWithDetails.session.updatedAt,
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue({
        ...mockSessionWithDetails,
        session: startedSession,
      });

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('This session has already started');
    });

    it('should throw error if session capacity exceeded', async () => {
      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      courseRepository.findById.mockResolvedValue(mockActiveCourse);
      reservationRepository.findBySessionId.mockResolvedValue([
        Reservation.reconstitute({
          id: 'reservation-123',
          sessionId: 'session-123',
          customerId: 'customer-123',
          name: '山田太郎',
          email: 'customer@example.com',
          phone: '090-1234-5678',
          notes: undefined,
          isOptIn: false,
          scheduleId: 'schedule-123',
          courseId: 'course-123',
          storeId: 'store-123',
          organizationId: 'org-123',
          participantCount: 9,
          status: ReservationStatus.NEW,
          confirmationCode: 'ABC123',
          selectedOptions: undefined,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ]); // 9 existing participants

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 2, // 9 + 2 = 11 > 10 capacity
        }),
      ).rejects.toThrow('Session capacity exceeded');
    });

    it('should send templated email if course has active template', async () => {
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Templated Title for {{customerName}}',
        bodyTemplate: 'Templated Body for {{courseName}}',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });
      const course = { id: 'course-123', name: 'コースA', confirmationMailTemplateId: template.id };

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(mockCustomer);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      reservationRepository.create.mockResolvedValue(undefined);
      const courseWithTemplate = Course.reconstitute({
        ...mockActiveCourseProps,
        confirmationMailTemplateId: template.id,
      });
      courseRepository.findById.mockResolvedValue(courseWithTemplate);
      storeRepository.findById.mockResolvedValue(mockStore);
      mailTemplateRepository.findById.mockResolvedValue(template);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerName: '山田太郎',
        customerEmail: 'yamada@example.com',
        participantCount: 1,
      });

      // Wait for async email sending
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'yamada@example.com',
        'Templated Title for 山田太郎',
        'Templated Body for コースA',
        { bcc: undefined, fromName: '店舗A' },
      );
      expect(emailHistoryRepository.create).toHaveBeenCalled();
      expect(mailService.sendReservationConfirmation).not.toHaveBeenCalled();
    });

    it('should fallback to default email if template is inactive', async () => {
      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Templated Title',
        bodyTemplate: 'Templated Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: false, // Inactive template
      });
      const course = { id: 'course-123', name: 'コースA', confirmationMailTemplateId: template.id };

      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      customerRepository.findByEmail.mockResolvedValue(mockCustomer);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      reservationRepository.create.mockResolvedValue(undefined);
      const courseWithInactiveTemplate = Course.reconstitute({
        ...mockActiveCourseProps,
        confirmationMailTemplateId: template.id,
      });
      const mockStore = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      courseRepository.findById.mockResolvedValue(courseWithInactiveTemplate);
      storeRepository.findById.mockResolvedValue(mockStore);
      mailTemplateRepository.findById.mockResolvedValue(template);
      mailService.sendReservationConfirmation.mockResolvedValue(undefined);

      await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerName: '山田太郎',
        customerEmail: 'yamada@example.com',
        participantCount: 1,
      });

      // Wait for async email sending
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mailService.sendReservationConfirmation).toHaveBeenCalled();
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should throw error if course not found', async () => {
      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      courseRepository.findById.mockResolvedValue(null);

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('Course not found');
    });

    it('should throw error if course is not active', async () => {
      const inactiveCourse = Course.reconstitute({
        ...mockActiveCourseProps,
        isActive: false,
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      courseRepository.findById.mockResolvedValue(inactiveCourse);

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('This course is not active');
    });

    it('should throw error if course publishStartDate is in the future', async () => {
      const futurePublishCourse = Course.reconstitute({
        ...mockActiveCourseProps,
        validStartAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1日後
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      courseRepository.findById.mockResolvedValue(futurePublishCourse);

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('This course has not been published yet');
    });

    it('should throw error if course publishEndDate is in the past', async () => {
      const pastPublishCourse = Course.reconstitute({
        ...mockActiveCourseProps,
        validEndAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1日前
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue(mockSessionWithDetails);
      courseRepository.findById.mockResolvedValue(pastPublishCourse);

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('This course publication period has ended');
    });

    it('should throw error if reservation is before acceptStartDays', async () => {
      const courseWithAcceptStartDays = Course.reconstitute({
        ...mockActiveCourseProps,
        acceptStartDays: 5, // 5日前から予約可能
      });
      // 予約枠開始が7日後、acceptStartDays=5の場合、予約開始日は7-5=2日後
      // 現在が0日後なので、2日後より前なのでエラー
      const sessionTooEarly = Session.reconstitute({
        id: mockSessionWithDetails.session.id,
        scheduleId: mockSessionWithDetails.session.scheduleId,
        courseId: mockSessionWithDetails.session.courseId,
        storeId: mockSessionWithDetails.session.storeId,
        organizationId: mockSessionWithDetails.session.organizationId,
        startAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7日後（予約開始日は2日後）
        endAt: mockSessionWithDetails.session.endAt,
        isActive: mockSessionWithDetails.session.isActive,
        createdAt: mockSessionWithDetails.session.createdAt,
        updatedAt: mockSessionWithDetails.session.updatedAt,
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue({
        ...mockSessionWithDetails,
        session: sessionTooEarly,
      });
      courseRepository.findById.mockResolvedValue(courseWithAcceptStartDays);
      reservationRepository.findBySessionId.mockResolvedValue([]);

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('Reservations for this session are not yet accepted');
    });

    it('should throw error if reservation is after acceptHours deadline', async () => {
      const courseWithAcceptHours = Course.reconstitute({
        ...mockActiveCourseProps,
        acceptHours: 24, // 24時間前まで予約可能
      });
      // 予約枠開始が23時間後（締切を過ぎている）
      const sessionTooLate = Session.reconstitute({
        id: mockSessionWithDetails.session.id,
        scheduleId: mockSessionWithDetails.session.scheduleId,
        courseId: mockSessionWithDetails.session.courseId,
        storeId: mockSessionWithDetails.session.storeId,
        organizationId: mockSessionWithDetails.session.organizationId,
        startAt: new Date(Date.now() + 23 * 60 * 60 * 1000), // 23時間後
        endAt: mockSessionWithDetails.session.endAt,
        isActive: mockSessionWithDetails.session.isActive,
        createdAt: mockSessionWithDetails.session.createdAt,
        updatedAt: mockSessionWithDetails.session.updatedAt,
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue({
        ...mockSessionWithDetails,
        session: sessionTooLate,
      });
      courseRepository.findById.mockResolvedValue(courseWithAcceptHours);
      reservationRepository.findBySessionId.mockResolvedValue([]);

      await expect(
        service.createReservationWithCustomer({
          organizationId: 'org-123',
          sessionId: 'session-123',
          customerName: 'Test',
          customerEmail: 'test@example.com',
          participantCount: 1,
        }),
      ).rejects.toThrow('Reservation deadline has passed');
    });

    it('should allow reservation when within acceptStartDays and acceptHours', async () => {
      const courseWithAcceptRules = Course.reconstitute({
        ...mockActiveCourseProps,
        acceptStartDays: 11, // 11日前から予約可能（10日後の予約枠の場合、予約開始日は10-11=-1日後、つまり1日前）
        acceptHours: 24, // 24時間前まで予約可能
      });
      // 予約枠開始が10日後（11日前以内：10-11=-1日後から予約可能、現在は0日後なので1日前より後でOK）
      // かつ25時間後（24時間前以内：OK）
      const validSession = Session.reconstitute({
        id: mockSessionWithDetails.session.id,
        scheduleId: mockSessionWithDetails.session.scheduleId,
        courseId: mockSessionWithDetails.session.courseId,
        storeId: mockSessionWithDetails.session.storeId,
        organizationId: mockSessionWithDetails.session.organizationId,
        startAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10日後（11日前以内：1日前から予約可能）
        endAt: mockSessionWithDetails.session.endAt,
        isActive: mockSessionWithDetails.session.isActive,
        createdAt: mockSessionWithDetails.session.createdAt,
        updatedAt: mockSessionWithDetails.session.updatedAt,
      });
      sessionRepository.findByIdWithDetails.mockResolvedValue({
        ...mockSessionWithDetails,
        session: validSession,
      });
      customerRepository.findByEmail.mockResolvedValue(null);
      reservationRepository.findBySessionId.mockResolvedValue([]);
      customerRepository.save.mockImplementation((customer: any) => Promise.resolve(customer));
      reservationRepository.create.mockResolvedValue(undefined);
      courseRepository.findById.mockResolvedValue(courseWithAcceptRules);

      const result = await service.createReservationWithCustomer({
        organizationId: 'org-123',
        sessionId: 'session-123',
        customerName: 'Test',
        customerEmail: 'test@example.com',
        participantCount: 1,
      });

      expect(reservationRepository.create).toHaveBeenCalled();
      expect(result.reservation).toBeDefined();
    });
  });

  describe('sendCancelEmail', () => {
    const baseReservationProps = {
      id: 'reservation-123',
      sessionId: 'session-123',
      customerId: 'customer-123',
      name: '山田太郎',
      email: 'customer@example.com',
      phone: '090-1234-5678',
      notes: undefined,
      isOptIn: false,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      storeId: 'store-123',
      organizationId: 'org-123',
      participantCount: 2,
      status: ReservationStatus.CANCELLED,
      confirmationCode: 'ABC123',
      selectedOptions: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockSession = Session.reconstitute({
      id: 'session-123',
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      storeId: 'store-123',
      organizationId: 'org-123',
      startAt: new Date('2024-01-15T10:00:00Z'),
      endAt: new Date('2024-01-15T11:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: 'store-123',
      code: 'ST001',
      name: '店舗A',
      organizationId: 'org-123',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganization = Organization.reconstitute({
      id: 'org-123',
      code: 'org1',
      name: 'Test Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    it('should send cancel email when template exists and is active', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const template = MailTemplate.create({
        name: 'Cancel Template',
        titleTemplate: '{{customerName}}様のご予約がキャンセルされました',
        bodyTemplate: '{{courseName}}のご予約をキャンセルいたしました',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });
      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        cancelMailTemplateId: template.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mailTemplateRepository.findById.mockResolvedValue(template);
      organizationRepository.findById.mockResolvedValue(mockOrganization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.sendCancelEmail(reservation, course, mockStore, mockSession);

      expect(mailTemplateRepository.findById).toHaveBeenCalledWith(template.id);
      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        '山田太郎様のご予約がキャンセルされました',
        'コースAのご予約をキャンセルいたしました',
        { bcc: undefined, fromName: '店舗A' },
      );
      expect(emailHistoryRepository.create).toHaveBeenCalled();
    });

    it('should not send cancel email if cancelMailTemplateId is not set', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        cancelMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const loggerDebugSpy = jest.spyOn((service as any).logger, 'debug');

      await service.sendCancelEmail(reservation, course, mockStore, mockSession);

      expect(loggerDebugSpy).toHaveBeenCalledWith(
        `Cancel mail template not set for course ${course.id}, skipping email send`,
      );
      expect(mailTemplateRepository.findById).not.toHaveBeenCalled();
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should not send cancel email if template not found', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        cancelMailTemplateId: 'template-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mailTemplateRepository.findById.mockResolvedValue(null);
      const loggerDebugSpy = jest.spyOn((service as any).logger, 'debug');

      await service.sendCancelEmail(reservation, course, mockStore, mockSession);

      expect(loggerDebugSpy).toHaveBeenCalledWith(
        `Cancel mail template template-123 not found or inactive, skipping email send`,
      );
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should not send cancel email if template is inactive', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const template = MailTemplate.create({
        name: 'Cancel Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: false,
      });
      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        cancelMailTemplateId: template.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mailTemplateRepository.findById.mockResolvedValue(template);
      const loggerDebugSpy = jest.spyOn((service as any).logger, 'debug');

      await service.sendCancelEmail(reservation, course, mockStore, mockSession);

      expect(loggerDebugSpy).toHaveBeenCalledWith(
        `Cancel mail template ${template.id} not found or inactive, skipping email send`,
      );
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
      expect(emailHistoryRepository.create).not.toHaveBeenCalled();
    });

    it('should include store email in BCC if available', async () => {
      const reservation = Reservation.reconstitute(baseReservationProps);
      const template = MailTemplate.create({
        name: 'Cancel Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });
      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        cancelMailTemplateId: template.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const storeWithEmail = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        email: 'store@example.com',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mailTemplateRepository.findById.mockResolvedValue(template);
      organizationRepository.findById.mockResolvedValue(mockOrganization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await service.sendCancelEmail(reservation, course, storeWithEmail, mockSession);

      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        expect.any(String),
        expect.any(String),
        { bcc: ['store@example.com'], fromName: '店舗A' },
      );
    });
  });

  describe('sendConfirmationEmailExtended', () => {
    it('should send default email when course has no confirmationMailTemplateId', async () => {
      const reservation = Reservation.reconstitute({
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: '山田太郎',
        email: 'customer@example.com',
        phone: '090-1234-5678',
        notes: undefined,
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        selectedOptions: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        confirmationMailTemplateId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const store = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const session = Session.reconstitute({
        id: 'session-123',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        startAt: new Date('2024-01-15T10:00:00Z'),
        endAt: new Date('2024-01-15T11:00:00Z'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await (service as any).sendConfirmationEmailExtended(reservation, course, store, session);

      expect(mailService.sendReservationConfirmation).toHaveBeenCalledWith(
        'customer@example.com',
        '山田太郎',
        'コースA',
        '店舗A',
        session.startAt,
        session.startAt,
        session.endAt,
        2,
        { bcc: undefined, fromName: '店舗A' },
      );
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should send default email when template is not found or inactive', async () => {
      const reservation = Reservation.reconstitute({
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: '山田太郎',
        email: 'customer@example.com',
        phone: '090-1234-5678',
        notes: undefined,
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        selectedOptions: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: false,
      });

      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        confirmationMailTemplateId: template.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const store = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const session = Session.reconstitute({
        id: 'session-123',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        startAt: new Date('2024-01-15T10:00:00Z'),
        endAt: new Date('2024-01-15T11:00:00Z'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mailTemplateRepository.findById.mockResolvedValue(template);

      await (service as any).sendConfirmationEmailExtended(reservation, course, store, session);

      expect(mailService.sendReservationConfirmation).toHaveBeenCalled();
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should send templated email when template exists and is active', async () => {
      const reservation = Reservation.reconstitute({
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: '山田太郎',
        email: 'customer@example.com',
        phone: '090-1234-5678',
        notes: undefined,
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        selectedOptions: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: '{{customerName}}様',
        bodyTemplate: '{{courseName}}のご予約ありがとうございます',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });

      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        confirmationMailTemplateId: template.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const store = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const session = Session.reconstitute({
        id: 'session-123',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        startAt: new Date('2024-01-15T10:00:00Z'),
        endAt: new Date('2024-01-15T11:00:00Z'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mailTemplateRepository.findById.mockResolvedValue(template);
      organizationRepository.findById.mockResolvedValue(organization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await (service as any).sendConfirmationEmailExtended(reservation, course, store, session);

      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        '山田太郎様',
        'コースAのご予約ありがとうございます',
        { bcc: undefined, fromName: '店舗A' },
      );
      expect(emailHistoryRepository.create).toHaveBeenCalled();
      expect(mailService.sendReservationConfirmation).not.toHaveBeenCalled();
    });

    it('should include store email in BCC when available', async () => {
      const reservation = Reservation.reconstitute({
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: '山田太郎',
        email: 'customer@example.com',
        phone: '090-1234-5678',
        notes: undefined,
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        selectedOptions: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const template = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Title',
        bodyTemplate: 'Body',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
      });

      const course = Course.reconstitute({
        id: 'course-123',
        name: 'コースA',
        description: 'テスト説明',
        categoryId: 'category-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        capacity: 10,
        duration: 60,
        basePrice: 1000,
        isActive: true,
        confirmationMailTemplateId: template.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const storeWithEmail = Store.reconstitute({
        id: 'store-123',
        code: 'ST001',
        name: '店舗A',
        organizationId: 'org-123',
        email: 'store@example.com',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const session = Session.reconstitute({
        id: 'session-123',
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        startAt: new Date('2024-01-15T10:00:00Z'),
        endAt: new Date('2024-01-15T11:00:00Z'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mailTemplateRepository.findById.mockResolvedValue(template);
      organizationRepository.findById.mockResolvedValue(organization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });

      await (service as any).sendConfirmationEmailExtended(
        reservation,
        course,
        storeWithEmail,
        session,
      );

      expect(mailService.sendWithTemplate).toHaveBeenCalledWith(
        'customer@example.com',
        expect.any(String),
        expect.any(String),
        { bcc: ['store@example.com'], fromName: '店舗A' },
      );
    });
  });
});
