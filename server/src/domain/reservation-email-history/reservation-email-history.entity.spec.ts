import { ReservationEmailHistory, EmailDirection } from './reservation-email-history.entity';

describe('ReservationEmailHistory', () => {
  const baseProps = {
    reservationId: 'reservation-123',
    storeId: 'store-123',
    organizationId: 'org-123',
    direction: EmailDirection.SENT,
    sentAt: new Date('2024-01-01T10:00:00Z'),
    title: 'Test Subject',
    content: 'Test Content',
    fromEmail: 'from@example.com',
    toEmail: 'to@example.com',
  };

  describe('create', () => {
    it('should create a reservation email history with all properties', () => {
      const history = ReservationEmailHistory.create({
        ...baseProps,
        mailTemplateId: 'template-123',
        messageId: 'msg-123',
        inReplyTo: 'reply-123',
        references: 'ref-123',
      });

      expect(history.id).toBeDefined();
      expect(history.reservationId).toBe(baseProps.reservationId);
      expect(history.mailTemplateId).toBe('template-123');
      expect(history.direction).toBe(EmailDirection.SENT);
      expect(history.sentAt).toBe(baseProps.sentAt);
      expect(history.title).toBe(baseProps.title);
      expect(history.content).toBe(baseProps.content);
      expect(history.fromEmail).toBe(baseProps.fromEmail);
      expect(history.toEmail).toBe(baseProps.toEmail);
      expect(history.messageId).toBe('msg-123');
      expect(history.inReplyTo).toBe('reply-123');
      expect(history.references).toBe('ref-123');
      expect(history.createdAt).toBeInstanceOf(Date);
      expect(history.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a reservation email history without optional fields', () => {
      const history = ReservationEmailHistory.create(baseProps);

      expect(history.id).toBeDefined();
      expect(history.reservationId).toBe(baseProps.reservationId);
      expect(history.mailTemplateId).toBeUndefined();
      expect(history.direction).toBe(EmailDirection.SENT);
      expect(history.messageId).toBeUndefined();
      expect(history.inReplyTo).toBeUndefined();
      expect(history.references).toBeUndefined();
    });

    it('should create with RECEIVED direction', () => {
      const history = ReservationEmailHistory.create({
        ...baseProps,
        direction: EmailDirection.RECEIVED,
      });

      expect(history.direction).toBe(EmailDirection.RECEIVED);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a reservation email history from stored data', () => {
      const storedData = {
        id: 'history-123',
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
        createdAt: new Date('2024-01-01T09:00:00Z'),
        updatedAt: new Date('2024-01-01T10:00:00Z'),
      };

      const history = ReservationEmailHistory.reconstitute(storedData);

      expect(history.id).toBe(storedData.id);
      expect(history.reservationId).toBe(storedData.reservationId);
      expect(history.mailTemplateId).toBe(storedData.mailTemplateId);
      expect(history.direction).toBe(storedData.direction);
      expect(history.sentAt).toBe(storedData.sentAt);
      expect(history.title).toBe(storedData.title);
      expect(history.content).toBe(storedData.content);
      expect(history.fromEmail).toBe(storedData.fromEmail);
      expect(history.toEmail).toBe(storedData.toEmail);
      expect(history.messageId).toBe(storedData.messageId);
      expect(history.inReplyTo).toBe(storedData.inReplyTo);
      expect(history.references).toBe(storedData.references);
      expect(history.createdAt).toBe(storedData.createdAt);
      expect(history.updatedAt).toBe(storedData.updatedAt);
    });

    it('should reconstitute without optional fields', () => {
      const storedData = {
        id: 'history-123',
        reservationId: 'reservation-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        direction: EmailDirection.SENT,
        sentAt: new Date('2024-01-01T10:00:00Z'),
        title: 'Test Subject',
        content: 'Test Content',
        fromEmail: 'from@example.com',
        toEmail: 'to@example.com',
        createdAt: new Date('2024-01-01T09:00:00Z'),
        updatedAt: new Date('2024-01-01T10:00:00Z'),
      };

      const history = ReservationEmailHistory.reconstitute(storedData as any);

      expect(history.mailTemplateId).toBeUndefined();
      expect(history.messageId).toBeUndefined();
      expect(history.inReplyTo).toBeUndefined();
      expect(history.references).toBeUndefined();
    });
  });

  describe('getters', () => {
    it('should return all property values via getters', () => {
      const history = ReservationEmailHistory.create({
        ...baseProps,
        mailTemplateId: 'template-123',
        messageId: 'msg-123',
        inReplyTo: 'reply-123',
        references: 'ref-123',
      });

      expect(history.id).toBeDefined();
      expect(history.reservationId).toBe(baseProps.reservationId);
      expect(history.mailTemplateId).toBe('template-123');
      expect(history.direction).toBe(EmailDirection.SENT);
      expect(history.sentAt).toBe(baseProps.sentAt);
      expect(history.title).toBe(baseProps.title);
      expect(history.content).toBe(baseProps.content);
      expect(history.fromEmail).toBe(baseProps.fromEmail);
      expect(history.toEmail).toBe(baseProps.toEmail);
      expect(history.messageId).toBe('msg-123');
      expect(history.inReplyTo).toBe('reply-123');
      expect(history.references).toBe('ref-123');
      expect(history.createdAt).toBeInstanceOf(Date);
      expect(history.updatedAt).toBeInstanceOf(Date);
    });
  });
});
