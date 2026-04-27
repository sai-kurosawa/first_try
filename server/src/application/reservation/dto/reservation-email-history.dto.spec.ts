import { ReservationEmailHistoryResponseDto } from './reservation-email-history.dto';
import { EmailDirection } from '../../../domain/reservation-email-history/reservation-email-history.entity';

describe('ReservationEmailHistoryResponseDto', () => {
  it('should create an instance with all properties', () => {
    const dto = new ReservationEmailHistoryResponseDto({
      id: 'history-1',
      reservationId: 'reservation-1',
      mailTemplateId: 'template-1',
      direction: EmailDirection.SENT,
      sentAt: new Date('2024-01-15T10:00:00Z'),
      title: 'Test Email',
      content: 'Test Content',
      fromEmail: 'from@example.com',
      toEmail: 'to@example.com',
      messageId: 'msg-123',
      inReplyTo: 'msg-122',
      references: 'msg-121',
      createdAt: new Date('2024-01-15T10:00:00Z'),
      updatedAt: new Date('2024-01-15T10:00:00Z'),
    });

    expect(dto.id).toBe('history-1');
    expect(dto.reservationId).toBe('reservation-1');
    expect(dto.mailTemplateId).toBe('template-1');
    expect(dto.direction).toBe(EmailDirection.SENT);
    expect(dto.sentAt).toEqual(new Date('2024-01-15T10:00:00Z'));
    expect(dto.title).toBe('Test Email');
    expect(dto.content).toBe('Test Content');
    expect(dto.fromEmail).toBe('from@example.com');
    expect(dto.toEmail).toBe('to@example.com');
    expect(dto.messageId).toBe('msg-123');
    expect(dto.inReplyTo).toBe('msg-122');
    expect(dto.references).toBe('msg-121');
    expect(dto.createdAt).toEqual(new Date('2024-01-15T10:00:00Z'));
    expect(dto.updatedAt).toEqual(new Date('2024-01-15T10:00:00Z'));
  });

  it('should create an instance with partial properties', () => {
    const dto = new ReservationEmailHistoryResponseDto({
      id: 'history-1',
      reservationId: 'reservation-1',
      direction: EmailDirection.RECEIVED,
      sentAt: new Date('2024-01-15T10:00:00Z'),
      title: 'Test Email',
      content: 'Test Content',
      fromEmail: 'from@example.com',
      toEmail: 'to@example.com',
      createdAt: new Date('2024-01-15T10:00:00Z'),
      updatedAt: new Date('2024-01-15T10:00:00Z'),
    });

    expect(dto.id).toBe('history-1');
    expect(dto.reservationId).toBe('reservation-1');
    expect(dto.mailTemplateId).toBeUndefined();
    expect(dto.direction).toBe(EmailDirection.RECEIVED);
    expect(dto.messageId).toBeUndefined();
    expect(dto.inReplyTo).toBeUndefined();
    expect(dto.references).toBeUndefined();
  });

  it('should create an instance with empty object', () => {
    const dto = new ReservationEmailHistoryResponseDto({});
    expect(dto).toBeDefined();
  });
});
