import { Injectable } from '@nestjs/common';
import { PrismaService } from '../persistence/prisma.service';
import {
  ReservationEmailHistory,
  EmailDirection,
} from '../../domain/reservation-email-history/reservation-email-history.entity';
import { ReservationEmailHistoryRepository } from '../../domain/reservation-email-history/reservation-email-history.repository';
import { EmailDirection as PrismaEmailDirection } from '@prisma/client';

@Injectable()
export class ReservationEmailHistoryRepositoryImpl implements ReservationEmailHistoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(history: ReservationEmailHistory): Promise<void> {
    await this.prisma.reservationEmailHistory.create({
      data: {
        id: history.id,
        reservationId: history.reservationId,
        mailTemplateId: history.mailTemplateId,
        storeId: history.storeId,
        organizationId: history.organizationId,
        direction: history.direction as unknown as PrismaEmailDirection,
        sentAt: history.sentAt,
        title: history.title,
        content: history.content,
        fromEmail: history.fromEmail,
        toEmail: history.toEmail,
        hoursBefore: history.hoursBefore,
        messageId: history.messageId,
        inReplyTo: history.inReplyTo,
        references: history.references,
        createdAt: history.createdAt,
        updatedAt: history.updatedAt,
      },
    });
  }

  async findByReservationId(reservationId: string): Promise<ReservationEmailHistory[]> {
    const records = await this.prisma.reservationEmailHistory.findMany({
      where: { reservationId },
      orderBy: { sentAt: 'desc' },
    });

    return records.map((record) =>
      ReservationEmailHistory.reconstitute({
        ...record,
        direction: record.direction as unknown as EmailDirection,
        organizationId: record.organizationId,
        storeId: record.storeId,
        mailTemplateId: record.mailTemplateId || undefined,
        hoursBefore: record.hoursBefore || undefined,
        messageId: record.messageId || undefined,
        inReplyTo: record.inReplyTo || undefined,
        references: record.references || undefined,
      }),
    );
  }
}
