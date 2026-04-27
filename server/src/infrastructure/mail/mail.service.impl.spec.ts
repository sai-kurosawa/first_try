import { MailServiceImpl } from './mail.service.impl';
import * as sgMail from '@sendgrid/mail';
import * as nodemailer from 'nodemailer';
import { Logger } from '@nestjs/common';

jest.mock('@sendgrid/mail', () => ({
  setApiKey: jest.fn(),
  send: jest.fn(),
}));

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

describe('MailServiceImpl', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
    process.env = { ...originalEnv };
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it('should set api key when SENDGRID_API_KEY is provided and send email', async () => {
    process.env.SENDGRID_API_KEY = 'dummy-key';
    process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

    const setApiKeySpy = jest.spyOn(sgMail, 'setApiKey');
    const sendSpy = jest.spyOn(sgMail, 'send').mockResolvedValue([{} as any, {} as any]);
    const logSpy = jest.spyOn(Logger.prototype, 'log');

    const service = new MailServiceImpl();

    await service.sendReservationConfirmation(
      'to@example.com',
      '山田太郎',
      'コースA',
      '店舗A',
      new Date('2024-01-01T09:00:00Z'),
      new Date('2024-01-01T09:00:00Z'),
      new Date('2024-01-01T10:00:00Z'),
      2,
    );

    expect(setApiKeySpy).toHaveBeenCalledWith('dummy-key');
    expect(sendSpy).toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalled();
  });

  it('should warn and not send when SENDGRID_API_KEY is missing', async () => {
    process.env = {};

    const warnSpy = jest.spyOn(Logger.prototype, 'warn');
    const sendSpy = jest.spyOn(sgMail, 'send');

    const service = new MailServiceImpl();
    await service.sendReservationConfirmation(
      'to@example.com',
      '山田太郎',
      'コースA',
      '店舗A',
      new Date('2024-01-01T09:00:00Z'),
      new Date('2024-01-01T09:00:00Z'),
      new Date('2024-01-01T10:00:00Z'),
      2,
    );

    expect(warnSpy).toHaveBeenCalled();
    expect(sendSpy).not.toHaveBeenCalled();
  });

  it('should catch and log errors from send', async () => {
    process.env.SENDGRID_API_KEY = 'dummy-key';
    process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

    jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
    jest.spyOn(sgMail, 'send').mockRejectedValue(new Error('send failed'));
    const errorSpy = jest.spyOn(Logger.prototype, 'error');

    const service = new MailServiceImpl();

    await expect(
      service.sendReservationConfirmation(
        'to@example.com',
        '山田太郎',
        'コースA',
        '店舗A',
        new Date('2024-01-01T09:00:00Z'),
        new Date('2024-01-01T09:00:00Z'),
        new Date('2024-01-01T10:00:00Z'),
        2,
      ),
    ).resolves.toBeUndefined();

    expect(errorSpy).toHaveBeenCalled();
  });

  it('should log response body when send fails with response', async () => {
    process.env.SENDGRID_API_KEY = 'dummy-key';
    process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

    const responseError = {
      response: { body: { message: 'invalid' } },
    };

    jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
    jest.spyOn(sgMail, 'send').mockRejectedValue(responseError);
    const errorSpy = jest.spyOn(Logger.prototype, 'error');

    const service = new MailServiceImpl();

    await service.sendReservationConfirmation(
      'to@example.com',
      '山田太郎',
      'コースA',
      '店舗A',
      new Date('2024-01-01T09:00:00Z'),
      new Date('2024-01-01T09:00:00Z'),
      new Date('2024-01-01T10:00:00Z'),
      2,
    );

    expect(errorSpy).toHaveBeenCalledWith('Failed to send email via SendGrid', responseError);
    expect(errorSpy).toHaveBeenCalledWith(responseError.response.body);
  });

  describe('sendWithTemplate', () => {
    it('should send email with template when SENDGRID_API_KEY is set', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      const mockResponse = {
        headers: {
          'x-message-id': 'msg-123',
        },
      };

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([mockResponse as any, {} as any]);
      const logSpy = jest.spyOn(Logger.prototype, 'log');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(sgMail.send).toHaveBeenCalledWith({
        to: 'to@example.com',
        from: 'from@example.com',
        subject: 'Subject',
        text: 'Body',
        html: 'Body',
      });
      expect(logSpy).toHaveBeenCalledWith(
        'Email sent to to@example.com via SendGrid. MessageId: msg-123',
      );
      expect(result).toEqual({ messageId: 'msg-123' });
    });

    it('should convert newlines to <br> in HTML', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([{} as any, {} as any]);

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Line 1\nLine 2\nLine 3');

      expect(sgMail.send).toHaveBeenCalledWith(
        expect.objectContaining({
          html: 'Line 1<br>Line 2<br>Line 3',
        }),
      );
    });

    it('should warn and return empty when SENDGRID_API_KEY is missing', async () => {
      process.env = {};

      const warnSpy = jest.spyOn(Logger.prototype, 'warn');
      const sendSpy = jest.spyOn(sgMail, 'send');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('SENDGRID_API_KEY is not set'));
      expect(sendSpy).not.toHaveBeenCalled();
      expect(result).toEqual({});
    });

    it('should use default from email when SENDGRID_FROM_EMAIL is not set', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      delete process.env.SENDGRID_FROM_EMAIL;

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([{} as any, {} as any]);

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(sgMail.send).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'noreply@example.com',
        }),
      );
    });

    it('should return empty messageId when response has no x-message-id header', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      const mockResponse = {
        headers: {},
      };

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([mockResponse as any, {} as any]);

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(result).toEqual({ messageId: undefined });
    });

    it('should catch and log errors from send', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockRejectedValue(new Error('send failed'));
      const errorSpy = jest.spyOn(Logger.prototype, 'error');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(errorSpy).toHaveBeenCalledWith('Failed to send email via SendGrid', expect.any(Error));
      expect(result).toEqual({});
    });

    it('should log response body when send fails with response', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      const responseError = {
        response: { body: { message: 'invalid' } },
      };

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockRejectedValue(responseError);
      const errorSpy = jest.spyOn(Logger.prototype, 'error');

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(errorSpy).toHaveBeenCalledWith('Failed to send email via SendGrid', responseError);
      expect(errorSpy).toHaveBeenCalledWith(responseError.response.body);
    });

    it('should include BCC when options.bcc is provided', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      const mockResponse = {
        headers: {
          'x-message-id': 'msg-123',
        },
      };

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([mockResponse as any, {} as any]);
      const logSpy = jest.spyOn(Logger.prototype, 'log');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body', {
        bcc: 'store@example.com',
      });

      expect(sgMail.send).toHaveBeenCalledWith({
        to: 'to@example.com',
        from: 'from@example.com',
        subject: 'Subject',
        text: 'Body',
        html: 'Body',
        bcc: ['store@example.com'],
      });
      expect(logSpy).toHaveBeenCalledWith(
        'Email sent to to@example.com (BCC: store@example.com) via SendGrid. MessageId: msg-123',
      );
      expect(result).toEqual({ messageId: 'msg-123' });
    });

    it('should not include BCC when options.bcc is undefined', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([{} as any, {} as any]);

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body', { bcc: undefined });

      expect(sgMail.send).toHaveBeenCalledWith({
        to: 'to@example.com',
        from: 'from@example.com',
        subject: 'Subject',
        text: 'Body',
        html: 'Body',
      });
    });

    it('should log BCC info when SENDGRID_API_KEY is not set', async () => {
      process.env = {};

      const warnSpy = jest.spyOn(Logger.prototype, 'warn');

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body', {
        bcc: 'store@example.com',
      });

      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('(BCC: store@example.com)'));
    });
  });

  describe('sendReservationConfirmation with BCC', () => {
    it('should pass BCC option to sendWithTemplate', async () => {
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([{} as any, {} as any]);

      const service = new MailServiceImpl();

      await service.sendReservationConfirmation(
        'to@example.com',
        '山田太郎',
        'コースA',
        '店舗A',
        new Date('2024-01-01T09:00:00Z'),
        new Date('2024-01-01T09:00:00Z'),
        new Date('2024-01-01T10:00:00Z'),
        2,
        { bcc: 'store@example.com' },
      );

      expect(sgMail.send).toHaveBeenCalledWith(
        expect.objectContaining({
          bcc: ['store@example.com'],
        }),
      );
    });
  });

  describe('SMTP provider', () => {
    let mockTransporter: {
      sendMail: jest.Mock;
    };

    beforeEach(() => {
      mockTransporter = {
        sendMail: jest.fn(),
      };
      (nodemailer.createTransport as jest.Mock).mockReturnValue(mockTransporter);
    });

    it('should initialize SMTP when MAIL_PROVIDER is smtp', () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';
      process.env.SMTP_FROM_EMAIL = 'from@smtp.example.com';

      const logSpy = jest.spyOn(Logger.prototype, 'log');

      new MailServiceImpl();

      expect(nodemailer.createTransport).toHaveBeenCalledWith({
        host: 'smtp.example.com',
        port: 587,
        secure: false,
        auth: {
          user: 'user@example.com',
          pass: 'password',
        },
        tls: {
          rejectUnauthorized: true,
        },
      });
      expect(logSpy).toHaveBeenCalledWith('SMTP initialized: smtp.example.com:587 (secure: false)');
    });

    it('should use secure connection when SMTP_SECURE is true', () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';
      process.env.SMTP_SECURE = 'true';

      new MailServiceImpl();

      expect(nodemailer.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          secure: true,
        }),
      );
    });

    it('should use secure connection when port is 465', () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '465';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';

      new MailServiceImpl();

      expect(nodemailer.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          secure: true,
        }),
      );
    });

    it('should set rejectUnauthorized to false when SMTP_REJECT_UNAUTHORIZED is false', () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';
      process.env.SMTP_REJECT_UNAUTHORIZED = 'false';

      new MailServiceImpl();

      expect(nodemailer.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          tls: {
            rejectUnauthorized: false,
          },
        }),
      );
    });

    it('should warn when SMTP configuration is incomplete', () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      // SMTP_USER and SMTP_PASSWORD are missing

      const warnSpy = jest.spyOn(Logger.prototype, 'warn');

      new MailServiceImpl();

      expect(warnSpy).toHaveBeenCalledWith(
        'SMTP configuration is incomplete. Required: SMTP_HOST, SMTP_USER, SMTP_PASSWORD',
      );
      expect(nodemailer.createTransport).not.toHaveBeenCalled();
    });

    it('should send email via SMTP', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';
      process.env.SMTP_FROM_EMAIL = 'from@smtp.example.com';

      const mockInfo = {
        messageId: 'smtp-msg-123',
      };
      mockTransporter.sendMail.mockResolvedValue(mockInfo);
      const logSpy = jest.spyOn(Logger.prototype, 'log');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: 'from@smtp.example.com',
        to: 'to@example.com',
        subject: 'Subject',
        text: 'Body',
        html: 'Body',
      });
      expect(logSpy).toHaveBeenCalledWith(
        'Email sent to to@example.com via SMTP. MessageId: smtp-msg-123',
      );
      expect(result).toEqual({ messageId: 'smtp-msg-123' });
    });

    it('should send email via SMTP with BCC', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';
      process.env.SMTP_FROM_EMAIL = 'from@smtp.example.com';

      const mockInfo = {
        messageId: 'smtp-msg-123',
      };
      mockTransporter.sendMail.mockResolvedValue(mockInfo);
      const logSpy = jest.spyOn(Logger.prototype, 'log');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body', {
        bcc: 'store@example.com',
      });

      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: 'from@smtp.example.com',
        to: 'to@example.com',
        subject: 'Subject',
        text: 'Body',
        html: 'Body',
        bcc: ['store@example.com'],
      });
      expect(logSpy).toHaveBeenCalledWith(
        'Email sent to to@example.com (BCC: store@example.com) via SMTP. MessageId: smtp-msg-123',
      );
      expect(result).toEqual({ messageId: 'smtp-msg-123' });
    });

    it('should convert newlines to <br> in HTML for SMTP', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';

      mockTransporter.sendMail.mockResolvedValue({ messageId: 'msg-123' });

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Line 1\nLine 2\nLine 3');

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          html: 'Line 1<br>Line 2<br>Line 3',
        }),
      );
    });

    it('should warn when SMTP transporter is not initialized', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      // SMTP configuration is incomplete, so transporter won't be initialized

      const warnSpy = jest.spyOn(Logger.prototype, 'warn');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('SMTP transporter is not initialized'),
      );
      expect(mockTransporter.sendMail).not.toHaveBeenCalled();
      expect(result).toEqual({});
    });

    it('should warn when SMTP transporter is not initialized with BCC', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      // SMTP configuration is incomplete, so transporter won't be initialized

      const warnSpy = jest.spyOn(Logger.prototype, 'warn');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body', {
        bcc: 'store@example.com',
      });

      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('SMTP transporter is not initialized'),
      );
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('(BCC: store@example.com)'));
      expect(mockTransporter.sendMail).not.toHaveBeenCalled();
      expect(result).toEqual({});
    });

    it('should handle SMTP send error', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';

      const error = new Error('SMTP send failed');
      mockTransporter.sendMail.mockRejectedValue(error);
      const errorSpy = jest.spyOn(Logger.prototype, 'error');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(errorSpy).toHaveBeenCalledWith('Failed to send email via SMTP', error);
      expect(result).toEqual({});
    });

    it('should use SMTP_FROM_EMAIL when available', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';
      process.env.SMTP_FROM_EMAIL = 'smtp@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'sendgrid@example.com';

      mockTransporter.sendMail.mockResolvedValue({ messageId: 'msg-123' });

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'smtp@example.com',
        }),
      );
    });

    it('should fallback to SENDGRID_FROM_EMAIL when SMTP_FROM_EMAIL is not set', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';
      process.env.SENDGRID_FROM_EMAIL = 'sendgrid@example.com';

      mockTransporter.sendMail.mockResolvedValue({ messageId: 'msg-123' });

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'sendgrid@example.com',
        }),
      );
    });

    it('should use default email when neither SMTP_FROM_EMAIL nor SENDGRID_FROM_EMAIL is set', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';

      mockTransporter.sendMail.mockResolvedValue({ messageId: 'msg-123' });

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'noreply@example.com',
        }),
      );
    });

    it('should send reservation confirmation via SMTP', async () => {
      process.env.MAIL_PROVIDER = 'smtp';
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'user@example.com';
      process.env.SMTP_PASSWORD = 'password';

      mockTransporter.sendMail.mockResolvedValue({ messageId: 'msg-123' });

      const service = new MailServiceImpl();

      await service.sendReservationConfirmation(
        'to@example.com',
        '山田太郎',
        'コースA',
        '店舗A',
        new Date('2024-01-01T09:00:00Z'),
        new Date('2024-01-01T09:00:00Z'),
        new Date('2024-01-01T10:00:00Z'),
        2,
      );

      expect(mockTransporter.sendMail).toHaveBeenCalled();
    });
  });

  describe('Unknown mail provider', () => {
    it('should warn when mail provider is unknown', async () => {
      process.env.MAIL_PROVIDER = 'unknown';

      const warnSpy = jest.spyOn(Logger.prototype, 'warn');

      const service = new MailServiceImpl();

      const result = await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Unknown mail provider: unknown'),
      );
      expect(result).toEqual({});
    });

    it('should include BCC info in warning for unknown provider', async () => {
      process.env.MAIL_PROVIDER = 'unknown';

      const warnSpy = jest.spyOn(Logger.prototype, 'warn');

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body', {
        bcc: 'store@example.com',
      });

      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('(BCC: store@example.com)'));
    });
  });

  describe('fromEmail priority', () => {
    it('should prioritize SMTP_FROM_EMAIL over SENDGRID_FROM_EMAIL for sendgrid', async () => {
      process.env.MAIL_PROVIDER = 'sendgrid';
      process.env.SENDGRID_API_KEY = 'dummy-key';
      process.env.SMTP_FROM_EMAIL = 'smtp@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'sendgrid@example.com';

      jest.spyOn(sgMail, 'setApiKey').mockImplementation(() => undefined);
      jest.spyOn(sgMail, 'send').mockResolvedValue([{} as any, {} as any]);

      const service = new MailServiceImpl();

      await service.sendWithTemplate('to@example.com', 'Subject', 'Body');

      expect(sgMail.send).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'smtp@example.com',
        }),
      );
    });
  });
});
