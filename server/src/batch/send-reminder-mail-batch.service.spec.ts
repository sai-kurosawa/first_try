import { Test, TestingModule } from '@nestjs/testing';
import { SendReminderMailBatchService } from './send-reminder-mail-batch.service';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { MAIL_SERVICE, MailService } from '../domain/mail/mail.service';
import {
  RESERVATION_EMAIL_HISTORY_REPOSITORY,
  ReservationEmailHistoryRepository,
} from '../domain/reservation-email-history/reservation-email-history.repository';
import { ReservationStatus } from '../domain/reservation/reservation.entity';
import { Decimal } from '@prisma/client/runtime/library';

describe('SendReminderMailBatchService', () => {
  let service: SendReminderMailBatchService;
  let prismaService: any;
  let mailService: jest.Mocked<MailService>;
  let emailHistoryRepository: jest.Mocked<ReservationEmailHistoryRepository>;

  const mockDate = new Date('2024-01-15T10:00:00Z');
  const mockNow = new Date('2024-01-12T10:00:00Z'); // 72時間前

  beforeEach(async () => {
    // Date.now()をモック
    jest.useFakeTimers();
    jest.setSystemTime(mockNow);

    const mockPrismaService = {
      courseReminderMailTemplate: {
        findMany: jest.fn(),
      },
      session: {
        findMany: jest.fn(),
      },
      reservationEmailHistory: {
        findFirst: jest.fn(),
      },
      course: {
        findUnique: jest.fn(),
      },
      store: {
        findUnique: jest.fn(),
      },
      organization: {
        findUnique: jest.fn(),
      },
    };

    const mockMailService = {
      sendWithTemplate: jest.fn(),
    };

    const mockEmailHistoryRepository = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendReminderMailBatchService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: MAIL_SERVICE,
          useValue: mockMailService,
        },
        {
          provide: RESERVATION_EMAIL_HISTORY_REPOSITORY,
          useValue: mockEmailHistoryRepository,
        },
      ],
    }).compile();

    service = module.get<SendReminderMailBatchService>(SendReminderMailBatchService);
    prismaService = module.get(PrismaService);
    mailService = module.get(MAIL_SERVICE);
    emailHistoryRepository = module.get(RESERVATION_EMAIL_HISTORY_REPOSITORY);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should send reminder mails successfully', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      const mockCourse = {
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: new Decimal(1000),
        organizationId: 'org-1',
        requirements: 'Requirements',
        itemsToBring: 'Items',
        notes: 'Notes',
        isActive: true,
        isCancellable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockStore = {
        id: 'store-1',
        code: 'store-1',
        name: 'Test Store',
        organizationId: 'org-1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockOrganization = {
        id: 'org-1',
        code: 'org-1',
        name: 'Test Organization',
        isActive: true,
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue(null);
      prismaService.course.findUnique.mockResolvedValue(mockCourse);
      prismaService.store.findUnique.mockResolvedValue(mockStore);
      prismaService.organization.findUnique.mockResolvedValue(mockOrganization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });
      emailHistoryRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(1);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(mailService.sendWithTemplate).toHaveBeenCalledTimes(1);
      expect(emailHistoryRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should skip reminder when reminder time has passed by more than 1 hour', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 24,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      // セッション開始: mockNow(Jan 12 10:00) + 20h = Jan 13 06:00
      // reminderTime = Jan 13 06:00 - 24h = Jan 12 06:00
      // grace = Jan 12 06:00 + 1h = Jan 12 07:00
      // now(Jan 12 10:00) > grace(Jan 12 07:00) → スキップされるべき
      const sessionStartAt = new Date(mockNow.getTime() + 20 * 60 * 60 * 1000);
      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: sessionStartAt,
        endAt: new Date(sessionStartAt.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 1,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(1);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should skip already sent reminder mails', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue({
        id: 'history-1',
      } as any);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(1);
      expect(result.errorCount).toBe(0);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should handle errors gracefully and continue processing', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue(null);
      prismaService.course.findUnique.mockResolvedValue(null); // エラーを発生させる

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(1);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should return success with zero counts when no reminder templates exist', async () => {
      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([]);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should skip inactive mail templates', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: false, // 非アクティブ
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(prismaService.session.findMany).not.toHaveBeenCalled();
    });

    it('should handle missing mailTemplate gracefully', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: null, // mailTemplateがnull
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(prismaService.session.findMany).not.toHaveBeenCalled();
    });

    it('should handle sessions with no reservations', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [], // 予約なし
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      prismaService.courseReminderMailTemplate.findMany.mockRejectedValue(
        new Error('Database error'),
      );

      const result = await service.execute();

      expect(result.success).toBe(false);
      expect(result.errorCount).toBe(1);
    });

    it('should handle reservation without scheduleId', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: null, // scheduleIdがない
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      const mockCourse = {
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: new Decimal(1000),
        organizationId: 'org-1',
        requirements: 'Requirements',
        itemsToBring: 'Items',
        notes: 'Notes',
        isActive: true,
        isCancellable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockStore = {
        id: 'store-1',
        code: 'store-1',
        name: 'Test Store',
        organizationId: 'org-1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue(null);
      prismaService.course.findUnique.mockResolvedValue(mockCourse);
      prismaService.store.findUnique.mockResolvedValue(mockStore);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(1);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should handle session without scheduleId', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: null, // scheduleIdがない
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      const mockCourse = {
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: new Decimal(1000),
        organizationId: 'org-1',
        requirements: 'Requirements',
        itemsToBring: 'Items',
        notes: 'Notes',
        isActive: true,
        isCancellable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockStore = {
        id: 'store-1',
        code: 'store-1',
        name: 'Test Store',
        organizationId: 'org-1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue(null);
      prismaService.course.findUnique.mockResolvedValue(mockCourse);
      prismaService.store.findUnique.mockResolvedValue(mockStore);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(1);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should handle missing store data', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      const mockCourse = {
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: new Decimal(1000),
        organizationId: 'org-1',
        requirements: 'Requirements',
        itemsToBring: 'Items',
        notes: 'Notes',
        isActive: true,
        isCancellable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue(null);
      prismaService.course.findUnique.mockResolvedValue(mockCourse);
      prismaService.store.findUnique.mockResolvedValue(null); // storeがnull

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(0);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(1);
      expect(mailService.sendWithTemplate).not.toHaveBeenCalled();
    });

    it('should handle organization being null', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      const mockCourse = {
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: new Decimal(1000),
        organizationId: 'org-1',
        requirements: 'Requirements',
        itemsToBring: 'Items',
        notes: 'Notes',
        isActive: true,
        isCancellable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockStore = {
        id: 'store-1',
        code: 'store-1',
        name: 'Test Store',
        organizationId: 'org-1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue(null);
      prismaService.course.findUnique.mockResolvedValue(mockCourse);
      prismaService.store.findUnique.mockResolvedValue(mockStore);
      prismaService.organization.findUnique.mockResolvedValue(null); // organizationがnull
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });
      emailHistoryRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(1);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(mailService.sendWithTemplate).toHaveBeenCalledTimes(1);
      expect(emailHistoryRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should handle course with null optional fields', async () => {
      const mockReminderTemplate = {
        id: 'template-1',
        courseId: 'course-1',
        mailTemplateId: 'mail-template-1',
        hoursBefore: 3,
        course: {
          id: 'course-1',
          name: 'Test Course',
        },
        mailTemplate: {
          id: 'mail-template-1',
          name: 'Reminder Template',
          titleTemplate: 'Reminder: {{courseName}}',
          bodyTemplate: 'Reminder body',
          organizationId: 'org-1',
          storeId: 'store-1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const mockSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: 'org-1',
        startAt: mockDate,
        endAt: new Date(mockDate.getTime() + 60 * 60 * 1000),
        capacity: 10,
        isCancelled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        reservations: [
          {
            id: 'reservation-1',
            sessionId: 'session-1',
            customerId: 'customer-1',
            name: 'Test User',
            email: 'test@example.com',
            phone: '090-1234-5678',
            notes: null,
            isOptIn: true,
            scheduleId: 'schedule-1',
            courseId: 'course-1',
            organizationId: 'org-1',
            participantCount: 2,
            status: ReservationStatus.NEW,
            confirmationCode: 'ABC123',
            storeId: 'store-1',
            selectedOptions: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      const mockCourse = {
        id: 'course-1',
        name: 'Test Course',
        description: 'Description',
        categoryId: 'cat-1',
        storeId: 'store-1',
        capacity: 10,
        duration: 60,
        basePrice: new Decimal(1000),
        organizationId: 'org-1',
        requirements: null, // null
        itemsToBring: null, // null
        notes: null, // null
        isActive: true,
        isCancellable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockStore = {
        id: 'store-1',
        code: 'store-1',
        name: 'Test Store',
        organizationId: 'org-1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockOrganization = {
        id: 'org-1',
        code: 'org-1',
        name: 'Test Organization',
        isActive: true,
      };

      prismaService.courseReminderMailTemplate.findMany.mockResolvedValue([mockReminderTemplate]);
      prismaService.session.findMany.mockResolvedValue([mockSession]);
      prismaService.reservationEmailHistory.findFirst.mockResolvedValue(null);
      prismaService.course.findUnique.mockResolvedValue(mockCourse);
      prismaService.store.findUnique.mockResolvedValue(mockStore);
      prismaService.organization.findUnique.mockResolvedValue(mockOrganization);
      mailService.sendWithTemplate.mockResolvedValue({ messageId: 'msg-123' });
      emailHistoryRepository.create.mockResolvedValue(undefined);

      const result = await service.execute();

      expect(result.success).toBe(true);
      expect(result.sentCount).toBe(1);
      expect(result.skippedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(mailService.sendWithTemplate).toHaveBeenCalledTimes(1);
      expect(emailHistoryRepository.create).toHaveBeenCalledTimes(1);
    });
  });
});
