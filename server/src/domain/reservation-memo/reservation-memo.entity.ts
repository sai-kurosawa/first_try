import { randomUUID } from 'crypto';

export interface ReservationMemoProps {
  id: string;
  reservationId: string;
  createdBy: string;
  storeId: string;
  organizationId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export class ReservationMemo {
  private constructor(private readonly props: ReservationMemoProps) {}

  get id(): string {
    return this.props.id;
  }

  get reservationId(): string {
    return this.props.reservationId;
  }

  get createdBy(): string {
    return this.props.createdBy;
  }

  get organizationId(): string {
    return this.props.organizationId;
  }

  get storeId(): string {
    return this.props.storeId;
  }

  get content(): string {
    return this.props.content;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  updateContent(content: string): void {
    (this.props as { content: string }).content = content;
    (this.props as { updatedAt: Date }).updatedAt = new Date();
  }

  static create(
    props: Omit<ReservationMemoProps, 'id' | 'createdAt' | 'updatedAt'>,
  ): ReservationMemo {
    const now = new Date();
    return new ReservationMemo({
      ...props,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReservationMemoProps): ReservationMemo {
    return new ReservationMemo(props);
  }
}
