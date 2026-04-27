import { randomUUID } from 'crypto';

interface CreateScheduleProps {
  courseId: string;
  storeId: string;
  organizationId: string;
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  isActive?: boolean;
  recurrencePattern?: string;
  recurrenceStartAt?: Date;
  recurrenceEndAt?: Date;
  recurrenceCount?: number;
  exceptionDates?: string;
}

interface ReconstituteScheduleProps extends Omit<CreateScheduleProps, 'isActive'> {
  id: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Schedule {
  private constructor(private readonly props: ReconstituteScheduleProps) {}

  static create(props: CreateScheduleProps): Schedule {
    // Validate time format (HH:mm, 24:00 allowed)
    const timeRegex = /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/;
    if (!timeRegex.test(props.startTime) || !timeRegex.test(props.endTime)) {
      throw new Error('Start time and end time must be in HH:mm format');
    }

    // Compare times as strings (HH:mm format allows string comparison)
    if (props.startTime >= props.endTime) {
      throw new Error('Start time must be before end time');
    }

    const now = new Date();
    return new Schedule({
      id: randomUUID(),
      ...props,
      isActive: props.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteScheduleProps): Schedule {
    return new Schedule(props);
  }

  update(props: Partial<Omit<CreateScheduleProps, 'organizationId' | 'courseId'>>): Schedule {
    const startTime = props.startTime !== undefined ? props.startTime : this.props.startTime;
    const endTime = props.endTime !== undefined ? props.endTime : this.props.endTime;

    // Validate time format if provided (24:00 allowed)
    if (props.startTime !== undefined || props.endTime !== undefined) {
      const timeRegex = /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/;
      if (props.startTime !== undefined && !timeRegex.test(props.startTime)) {
        throw new Error('Start time must be in HH:mm format');
      }
      if (props.endTime !== undefined && !timeRegex.test(props.endTime)) {
        throw new Error('End time must be in HH:mm format');
      }
    }

    if (startTime >= endTime) {
      throw new Error('Start time must be before end time');
    }

    return new Schedule({
      ...this.props,
      ...props,
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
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

  get startTime(): string {
    return this.props.startTime;
  }

  get endTime(): string {
    return this.props.endTime;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get recurrencePattern(): string | undefined {
    return this.props.recurrencePattern;
  }

  get recurrenceStartAt(): Date | undefined {
    return this.props.recurrenceStartAt;
  }

  get recurrenceEndAt(): Date | undefined {
    return this.props.recurrenceEndAt;
  }

  get recurrenceCount(): number | undefined {
    return this.props.recurrenceCount;
  }

  get exceptionDates(): string | undefined {
    return this.props.exceptionDates;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
