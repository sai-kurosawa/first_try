import { Injectable, Logger } from '@nestjs/common';
import * as sgMail from '@sendgrid/mail';
import * as nodemailer from 'nodemailer';
import { MailService, SendMailOptions } from '../../domain/mail/mail.service';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

type MailProvider = 'sendgrid' | 'smtp';

@Injectable()
export class MailServiceImpl implements MailService {
  private readonly logger = new Logger(MailServiceImpl.name);
  private readonly mailProvider: MailProvider;
  private readonly fromEmail: string;
  private smtpTransporter: nodemailer.Transporter | null = null;

  constructor() {
    // メール送信方法を決定（デフォルトはsendgrid）
    this.mailProvider = (process.env.MAIL_PROVIDER?.toLowerCase() as MailProvider) || 'sendgrid';
    this.fromEmail =
      process.env.SMTP_FROM_EMAIL || process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com';

    if (this.mailProvider === 'sendgrid') {
      if (process.env.SENDGRID_API_KEY) {
        sgMail.setApiKey(process.env.SENDGRID_API_KEY);
        this.logger.log('SendGrid initialized');
      } else {
        this.logger.warn('SENDGRID_API_KEY is not set');
      }
    } else if (this.mailProvider === 'smtp') {
      this.initializeSmtp();
    }
  }

  private initializeSmtp(): void {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER;
    const password = process.env.SMTP_PASSWORD;
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;

    if (!host || !user || !password) {
      this.logger.warn(
        'SMTP configuration is incomplete. Required: SMTP_HOST, SMTP_USER, SMTP_PASSWORD',
      );
      return;
    }

    this.smtpTransporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass: password,
      },
      // TLS設定
      tls: {
        rejectUnauthorized: process.env.SMTP_REJECT_UNAUTHORIZED !== 'false',
      },
    });

    this.logger.log(`SMTP initialized: ${host}:${port} (secure: ${secure})`);
  }

  async sendReservationConfirmation(
    to: string,
    customerName: string,
    courseName: string,
    storeName: string,
    reservationDate: Date,
    startTime: Date,
    endTime: Date,
    participantCount: number,
    options?: SendMailOptions,
  ): Promise<void> {
    const dateStr = format(reservationDate, 'yyyy年M月d日(E)', { locale: ja });
    const timeStr = `${format(startTime, 'HH:mm')} - ${format(endTime, 'HH:mm')}`;

    const subject = '【予約完了】ご予約ありがとうございます';
    const text = `
${customerName} 様

この度はご予約いただきありがとうございます。
以下の内容で予約を承りました。

店舗名: ${storeName}
コース: ${courseName}
日時: ${dateStr} ${timeStr}
人数: ${participantCount}名

当日はお気をつけてお越しください。
    `;

    await this.sendWithTemplate(to, subject, text, options);
  }

  async sendWithTemplate(
    to: string,
    title: string,
    body: string,
    options?: SendMailOptions,
  ): Promise<{ messageId?: string }> {
    if (this.mailProvider === 'sendgrid') {
      return this.sendViaSendGrid(to, title, body, options);
    } else if (this.mailProvider === 'smtp') {
      return this.sendViaSmtp(to, title, body, options);
    } else {
      const bccInfo = options?.bcc ? ` (BCC: ${options.bcc})` : '';
      this.logger.warn(
        `Unknown mail provider: ${this.mailProvider}. Email to ${to}${bccInfo} was not sent. Content preview:\nSubject: ${title}\n${body}`,
      );
      return {};
    }
  }

  private async sendViaSendGrid(
    to: string,
    title: string,
    body: string,
    options?: SendMailOptions,
  ): Promise<{ messageId?: string }> {
    const from = options?.fromName
      ? { name: `【${options.fromName}】`, email: this.fromEmail }
      : this.fromEmail;
    const msg: sgMail.MailDataRequired = {
      to: to,
      from,
      subject: title,
      text: body,
      html: body.replace(/\n/g, '<br>'),
    };

    // BCCを追加（宛先とBCCが同じ場合は追加しない）
    let bccAdded = false;
    let bccList: string[] = [];
    if (options?.bcc) {
      const bccArray = Array.isArray(options.bcc) ? options.bcc : [options.bcc];
      bccList = bccArray.filter((bcc) => bcc.toLowerCase() !== to.toLowerCase());

      if (bccList.length > 0) {
        msg.bcc = bccList;
        bccAdded = true;
      }

      const skippedBcc = bccArray.filter((bcc) => bcc.toLowerCase() === to.toLowerCase());
      if (skippedBcc.length > 0) {
        this.logger.warn(
          `BCC address(es) ${skippedBcc.join(', ')} same as recipient ${to}, skipping to avoid duplicate`,
        );
      }
    }

    try {
      if (process.env.SENDGRID_API_KEY) {
        const [response] = await sgMail.send(msg);
        const messageId = response.headers['x-message-id'];
        const bccInfo = bccAdded ? ` (BCC: ${bccList.join(', ')})` : '';
        this.logger.log(`Email sent to ${to}${bccInfo} via SendGrid. MessageId: ${messageId}`);
        return { messageId };
      } else {
        const bccInfo = bccAdded ? ` (BCC: ${bccList.join(', ')})` : '';
        this.logger.warn(
          `SENDGRID_API_KEY is not set. Email to ${to}${bccInfo} was not sent. Content preview:\nSubject: ${title}\n${body}`,
        );
        return {};
      }
    } catch (error) {
      this.logger.error('Failed to send email via SendGrid', error);
      if (error.response) {
        this.logger.error(error.response.body);
      }
      return {};
    }
  }

  private async sendViaSmtp(
    to: string,
    title: string,
    body: string,
    options?: SendMailOptions,
  ): Promise<{ messageId?: string }> {
    if (!this.smtpTransporter) {
      const bccInfo = options?.bcc ? ` (BCC: ${options.bcc})` : '';
      this.logger.warn(
        `SMTP transporter is not initialized. Email to ${to}${bccInfo} was not sent. Content preview:\nSubject: ${title}\n${body}`,
      );
      return {};
    }

    const smtpFrom = options?.fromName
      ? `【${options.fromName}】 <${this.fromEmail}>`
      : this.fromEmail;
    const mailOptions: nodemailer.SendMailOptions = {
      from: smtpFrom,
      to: to,
      subject: title,
      text: body,
      html: body.replace(/\n/g, '<br>'),
    };

    // BCCを追加（宛先とBCCが同じ場合は追加しない）
    let bccAdded = false;
    let bccList: string[] = [];
    if (options?.bcc) {
      const bccArray = Array.isArray(options.bcc) ? options.bcc : [options.bcc];
      bccList = bccArray.filter((bcc) => bcc.toLowerCase() !== to.toLowerCase());

      if (bccList.length > 0) {
        mailOptions.bcc = bccList;
        bccAdded = true;
      }

      const skippedBcc = bccArray.filter((bcc) => bcc.toLowerCase() === to.toLowerCase());
      if (skippedBcc.length > 0) {
        this.logger.warn(
          `BCC address(es) ${skippedBcc.join(', ')} same as recipient ${to}, skipping to avoid duplicate`,
        );
      }
    }

    try {
      const info = await this.smtpTransporter.sendMail(mailOptions);
      const messageId = info.messageId;
      const bccInfo = bccAdded ? ` (BCC: ${bccList.join(', ')})` : '';
      this.logger.log(`Email sent to ${to}${bccInfo} via SMTP. MessageId: ${messageId}`);
      return { messageId };
    } catch (error) {
      this.logger.error('Failed to send email via SMTP', error);
      return {};
    }
  }
}
