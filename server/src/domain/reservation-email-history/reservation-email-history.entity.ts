import { randomUUID } from 'crypto';

export enum EmailDirection {
  SENT = 'SENT',
  RECEIVED = 'RECEIVED',
}

export interface ReservationEmailHistoryProps {
  id: string;
  reservationId: string;
  mailTemplateId?: string;
  storeId: string;
  organizationId: string;
  direction: EmailDirection;
  sentAt: Date;
  title: string;
  content: string;
  fromEmail: string;
  toEmail: string;
  hoursBefore?: number;
  messageId?: string;
  inReplyTo?: string;
  references?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class ReservationEmailHistory {
  private constructor(private readonly props: ReservationEmailHistoryProps) {}

  get id(): string {
    return this.props.id;
  }

  get reservationId(): string {
    return this.props.reservationId;
  }

  get mailTemplateId(): string | undefined {
    return this.props.mailTemplateId;
  }

  get organizationId(): string {
    return this.props.organizationId;
  }

  get storeId(): string {
    return this.props.storeId;
  }

  get direction(): EmailDirection {
    return this.props.direction;
  }

  get sentAt(): Date {
    return this.props.sentAt;
  }

  get title(): string {
    return this.props.title;
  }

  get content(): string {
    return this.props.content;
  }

  get fromEmail(): string {
    return this.props.fromEmail;
  }

  get toEmail(): string {
    return this.props.toEmail;
  }

  get hoursBefore(): number | undefined {
    return this.props.hoursBefore;
  }

  get messageId(): string | undefined {
    return this.props.messageId;
  }

  get inReplyTo(): string | undefined {
    return this.props.inReplyTo;
  }

  get references(): string | undefined {
    return this.props.references;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  static create(
    props: Omit<ReservationEmailHistoryProps, 'id' | 'createdAt' | 'updatedAt'>,
  ): ReservationEmailHistory {
    const now = new Date();
    return new ReservationEmailHistory({
      ...props,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReservationEmailHistoryProps): ReservationEmailHistory {
    return new ReservationEmailHistory(props);
  }
}
