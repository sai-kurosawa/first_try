import { Test, TestingModule } from '@nestjs/testing';
import { ReservationEmailHistoryRepositoryImpl } from './reservation-email-history.repository.impl';
import { PrismaService } from './prisma.service';
import {
  ReservationEmailHistory,
  EmailDirection,
} from '../../domain/reservation-email-history/reservation-email-history.entity';

describe('ReservationEmailHistoryRepositoryImpl', () => {
  let repository: ReservationEmailHistoryRepositoryImpl;
  let prisma: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const mockPrisma = {
      reservationEmailHistory: {
        create: jest.fn().mockResolvedValue({}),
        findMany: jest.fn().mockResolvedValue([]),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationEmailHistoryRepositoryImpl,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    repository = module.get<ReservationEmailHistoryRepositoryImpl>(
      ReservationEmailHistoryRepositoryImpl,
    );
    prisma = module.get(PrismaService);
  });

  describe('create', () => {
    it('should create a reservation email history', async () => {
      const history = ReservationEmailHistory.create({
        reservationId: 'reservation-123',
        mailTemplateId: 'template-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        direction: EmailDirection.SENT,
        sentAt: new Date('2024-01-01T10:00:00Z'),
        title: 'Test Subject',
        content: 'Test Content',
        fromEmail: 'from@example.com',
        toEmail: 'to@example.com',
        messageId: 'msg-123',
        inReplyTo: 'reply-123',
        references: 'ref-123',
      });

      (prisma.reservationEmailHistory.create as jest.Mock).mockResolvedValue({
        id: history.id,
        reservationId: history.reservationId,
        mailTemplateId: history.mailTemplateId,
        storeId: history.storeId,
        organizationId: history.organizationId,
        direction: 'SENT',
        sentAt: history.sentAt,
        title: history.title,
        content: history.content,
        fromEmail: history.fromEmail,
        toEmail: history.toEmail,
        messageId: history.messageId,
        inReplyTo: history.inReplyTo,
        references: history.references,
        createdAt: history.createdAt,
        updatedAt: history.updatedAt,
      } as any);

      await repository.create(history);

      expect(prisma.reservationEmailHistory.create as jest.Mock).toHaveBeenCalledWith({
        data: {
          id: history.id,
          reservationId: history.reservationId,
          mailTemplateId: history.mailTemplateId,
          storeId: history.storeId,
          organizationId: history.organizationId,
          direction: 'SENT',
          sentAt: history.sentAt,
          title: history.title,
          content: history.content,
          fromEmail: history.fromEmail,
          toEmail: history.toEmail,
          messageId: history.messageId,
          inReplyTo: history.inReplyTo,
          references: history.references,
          createdAt: history.createdAt,
          updatedAt: history.updatedAt,
        },
      });
    });

    it('should create a reservation email history without optional fields', async () => {
      const history = ReservationEmailHistory.create({
        reservationId: 'reservation-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        direction: EmailDirection.SENT,
        sentAt: new Date('2024-01-01T10:00:00Z'),
        title: 'Test Subject',
        content: 'Test Content',
        fromEmail: 'from@example.com',
        toEmail: 'to@example.com',
      });

      (prisma.reservationEmailHistory.create as jest.Mock).mockResolvedValue({
        id: history.id,
        reservationId: history.reservationId,
        mailTemplateId: null,
        storeId: history.storeId,
        organizationId: history.organizationId,
        direction: 'SENT',
        sentAt: history.sentAt,
        title: history.title,
        content: history.content,
        fromEmail: history.fromEmail,
        toEmail: history.toEmail,
        messageId: null,
        inReplyTo: null,
        references: null,
        createdAt: history.createdAt,
        updatedAt: history.updatedAt,
      } as any);

      await repository.create(history);

      expect(prisma.reservationEmailHistory.create as jest.Mock).toHaveBeenCalledWith({
        data: {
          id: history.id,
          reservationId: history.reservationId,
          mailTemplateId: undefined,
          storeId: history.storeId,
          organizationId: history.organizationId,
          direction: 'SENT',
          sentAt: history.sentAt,
          title: history.title,
          content: history.content,
          fromEmail: history.fromEmail,
          toEmail: history.toEmail,
          messageId: undefined,
          inReplyTo: undefined,
          references: undefined,
          createdAt: history.createdAt,
          updatedAt: history.updatedAt,
        },
      });
    });
  });

  describe('findByReservationId', () => {
    it('should find email histories by reservation id', async () => {
      const reservationId = 'reservation-123';
      const prismaRecords = [
        {
          id: 'history-1',
          reservationId,
          mailTemplateId: 'template-123',
          direction: 'SENT',
          sentAt: new Date('2024-01-01T10:00:00Z'),
          title: 'Subject 1',
          content: 'Content 1',
          fromEmail: 'from@example.com',
          toEmail: 'to@example.com',
          messageId: 'msg-1',
          inReplyTo: null,
          references: null,
          createdAt: new Date('2024-01-01T10:00:00Z'),
          updatedAt: new Date('2024-01-01T10:00:00Z'),
        },
        {
          id: 'history-2',
          reservationId,
          mailTemplateId: null,
          direction: 'RECEIVED',
          sentAt: new Date('2024-01-01T11:00:00Z'),
          title: 'Subject 2',
          content: 'Content 2',
          fromEmail: 'from2@example.com',
          toEmail: 'to2@example.com',
          messageId: null,
          inReplyTo: 'reply-1',
          references: 'ref-1',
          createdAt: new Date('2024-01-01T11:00:00Z'),
          updatedAt: new Date('2024-01-01T11:00:00Z'),
        },
      ];

      (prisma.reservationEmailHistory.findMany as jest.Mock).mockResolvedValue(
        prismaRecords as any,
      );

      const result = await repository.findByReservationId(reservationId);

      expect(prisma.reservationEmailHistory.findMany as jest.Mock).toHaveBeenCalledWith({
        where: { reservationId },
        orderBy: { sentAt: 'desc' },
      });

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('history-1');
      expect(result[0].direction).toBe(EmailDirection.SENT);
      expect(result[0].mailTemplateId).toBe('template-123');
      expect(result[0].messageId).toBe('msg-1');
      expect(result[1].id).toBe('history-2');
      expect(result[1].direction).toBe(EmailDirection.RECEIVED);
      expect(result[1].mailTemplateId).toBeUndefined();
      expect(result[1].messageId).toBeUndefined();
      expect(result[1].inReplyTo).toBe('reply-1');
      expect(result[1].references).toBe('ref-1');
    });

    it('should return empty array when no histories found', async () => {
      const reservationId = 'reservation-123';
      (prisma.reservationEmailHistory.findMany as jest.Mock).mockResolvedValue([]);

      const result = await repository.findByReservationId(reservationId);

      expect(result).toEqual([]);
    });
  });
});
