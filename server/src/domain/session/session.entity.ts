import { randomUUID } from 'crypto';

interface CreateSessionProps {
  scheduleId: string;
  courseId: string;
  storeId: string;
  organizationId: string;
  startAt: Date;
  endAt: Date;
  isActive?: boolean;
}

interface ReconstituteSessionProps extends CreateSessionProps {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Session {
  private constructor(private readonly props: ReconstituteSessionProps) {}

  static create(props: CreateSessionProps): Session {
    if (props.startAt >= props.endAt) {
      throw new Error('Start time must be before end time');
    }

    const now = new Date();
    return new Session({
      id: randomUUID(),
      ...props,
      isActive: props.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteSessionProps): Session {
    return new Session(props);
  }

  update(props: Partial<Omit<CreateSessionProps, 'organizationId' | 'scheduleId'>>): Session {
    const startAt = props.startAt !== undefined ? props.startAt : this.props.startAt;
    const endAt = props.endAt !== undefined ? props.endAt : this.props.endAt;

    if (startAt >= endAt) {
      throw new Error('Start time must be before end time');
    }

    return new Session({
      ...this.props,
      ...props,
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }

  get scheduleId(): string {
    return this.props.scheduleId;
  }

  get courseId(): string {
    return this.props.courseId;
  }

  get storeId(): string {
    return this.props.storeId;
  }

  get organizationId(): string {
    return this.props.organizationId;
  }

  get startAt(): Date {
    return this.props.startAt;
  }

  get endAt(): Date {
    return this.props.endAt;
  }

  get isActive(): boolean {
    return this.props.isActive ?? true;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  isBookable(at: Date): boolean {
    if (!this.isActive) {
      return false;
    }

    if (at > this.startAt) {
      return false;
    }

    return true;
  }
}
