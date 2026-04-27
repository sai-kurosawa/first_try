export interface SendMailOptions {
  bcc?: string | string[];
  fromName?: string;
}

export interface MailService {
  sendReservationConfirmation(
    to: string,
    customerName: string,
    courseName: string,
    storeName: string,
    reservationDate: Date,
    startTime: Date,
    endTime: Date,
    participantCount: number,
    options?: SendMailOptions,
  ): Promise<void>;

  sendWithTemplate(
    to: string,
    title: string,
    body: string,
    options?: SendMailOptions,
  ): Promise<{ messageId?: string }>;
}

export const MAIL_SERVICE = 'MAIL_SERVICE';
