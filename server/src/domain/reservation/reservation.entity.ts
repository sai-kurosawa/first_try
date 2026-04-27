export enum ReservationStatus {
  NEW = 'NEW',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export class Reservation {
  constructor(
    public readonly id: string,
    public readonly sessionId: string,
    public readonly customerId: string,
    public readonly name: string | undefined,
    public readonly email: string,
    public readonly phone: string | undefined,
    public readonly notes: string | undefined,
    public readonly isOptIn: boolean,
    public readonly scheduleId: string,
    public readonly courseId: string,
    public readonly organizationId: string,
    public readonly participantCount: number,
    public readonly status: ReservationStatus,
    public readonly confirmationCode: string,
    public readonly storeId: string,
    public readonly selectedOptions?: Record<string, unknown>,
    public readonly utmSource?: string,
    public readonly utmMedium?: string,
    public readonly utmCampaign?: string,
    public readonly utmContent?: string,
    public readonly utmTerm?: string,
    public readonly fingerprintId?: string,
    public readonly visitSessionId?: string,
    public readonly nameKana?: string,
    public readonly gender?: string,
    public readonly birthDate?: Date,
    public readonly age?: number,
    public readonly referralSource?: string,
    public readonly referralSourceOther?: string,
    public readonly purpose?: string,
    public readonly purposeOther?: string,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {}

  static create(props: {
    sessionId: string;
    customerId: string;
    name?: string;
    email: string;
    phone?: string;
    notes?: string;
    isOptIn?: boolean;
    scheduleId: string;
    courseId: string;
    organizationId: string;
    participantCount: number;
    storeId: string;
    selectedOptions?: Record<string, unknown>;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    utmTerm?: string;
    fingerprintId?: string;
    visitSessionId?: string;
    nameKana?: string;
    gender?: string;
    birthDate?: Date;
    age?: number;
    referralSource?: string;
    referralSourceOther?: string;
    purpose?: string;
    purposeOther?: string;
  }): Reservation {
    return new Reservation(
      crypto.randomUUID(),
      props.sessionId,
      props.customerId,
      props.name,
      props.email,
      props.phone,
      props.notes,
      props.isOptIn ?? false,
      props.scheduleId,
      props.courseId,
      props.organizationId,
      props.participantCount,
      ReservationStatus.NEW,
      Reservation.generateConfirmationCode(),
      props.storeId,
      props.selectedOptions,
      props.utmSource,
      props.utmMedium,
      props.utmCampaign,
      props.utmContent,
      props.utmTerm,
      props.fingerprintId,
      props.visitSessionId,
      props.nameKana,
      props.gender,
      props.birthDate,
      props.age,
      props.referralSource,
      props.referralSourceOther,
      props.purpose,
      props.purposeOther,
    );
  }

  static reconstitute(props: {
    id: string;
    sessionId: string;
    customerId: string;
    name?: string;
    email: string;
    phone?: string;
    notes?: string;
    isOptIn: boolean;
    scheduleId: string;
    courseId: string;
    organizationId: string;
    participantCount: number;
    status: ReservationStatus;
    confirmationCode: string;
    storeId: string;
    selectedOptions?: Record<string, unknown>;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    utmTerm?: string;
    fingerprintId?: string;
    visitSessionId?: string;
    nameKana?: string;
    gender?: string;
    birthDate?: Date;
    age?: number;
    referralSource?: string;
    referralSourceOther?: string;
    purpose?: string;
    purposeOther?: string;
    createdAt: Date;
    updatedAt: Date;
  }): Reservation {
    return new Reservation(
      props.id,
      props.sessionId,
      props.customerId,
      props.name,
      props.email,
      props.phone,
      props.notes,
      props.isOptIn,
      props.scheduleId,
      props.courseId,
      props.organizationId,
      props.participantCount,
      props.status,
      props.confirmationCode,
      props.storeId,
      props.selectedOptions,
      props.utmSource,
      props.utmMedium,
      props.utmCampaign,
      props.utmContent,
      props.utmTerm,
      props.fingerprintId,
      props.visitSessionId,
      props.nameKana,
      props.gender,
      props.birthDate,
      props.age,
      props.referralSource,
      props.referralSourceOther,
      props.purpose,
      props.purposeOther,
      props.createdAt,
      props.updatedAt,
    );
  }

  update(props: {
    participantCount?: number;
    status?: ReservationStatus;
    selectedOptions?: Record<string, unknown>;
    name?: string;
    email?: string;
    phone?: string;
    notes?: string;
    isOptIn?: boolean;
    nameKana?: string;
    gender?: string;
    birthDate?: Date;
    age?: number;
    referralSource?: string;
    referralSourceOther?: string;
    purpose?: string;
    purposeOther?: string;
  }): Reservation {
    return new Reservation(
      this.id,
      this.sessionId,
      this.customerId,
      props.name ?? this.name,
      props.email ?? this.email,
      props.phone ?? this.phone,
      props.notes ?? this.notes,
      props.isOptIn ?? this.isOptIn,
      this.scheduleId,
      this.courseId,
      this.organizationId,
      props.participantCount ?? this.participantCount,
      props.status ?? this.status,
      this.confirmationCode,
      this.storeId,
      props.selectedOptions ?? this.selectedOptions,
      this.utmSource,
      this.utmMedium,
      this.utmCampaign,
      this.utmContent,
      this.utmTerm,
      this.fingerprintId,
      this.visitSessionId,
      props.nameKana ?? this.nameKana,
      props.gender ?? this.gender,
      props.birthDate ?? this.birthDate,
      props.age ?? this.age,
      props.referralSource ?? this.referralSource,
      props.referralSourceOther ?? this.referralSourceOther,
      props.purpose ?? this.purpose,
      props.purposeOther ?? this.purposeOther,
      this.createdAt,
      new Date(),
    );
  }

  private changeStatus(newStatus: ReservationStatus): Reservation {
    return new Reservation(
      this.id,
      this.sessionId,
      this.customerId,
      this.name,
      this.email,
      this.phone,
      this.notes,
      this.isOptIn,
      this.scheduleId,
      this.courseId,
      this.organizationId,
      this.participantCount,
      newStatus,
      this.confirmationCode,
      this.storeId,
      this.selectedOptions,
      this.utmSource,
      this.utmMedium,
      this.utmCampaign,
      this.utmContent,
      this.utmTerm,
      this.fingerprintId,
      this.visitSessionId,
      this.nameKana,
      this.gender,
      this.birthDate,
      this.age,
      this.referralSource,
      this.referralSourceOther,
      this.purpose,
      this.purposeOther,
      this.createdAt,
      new Date(),
    );
  }

  cancel(): Reservation {
    return this.changeStatus(ReservationStatus.CANCELLED);
  }

  complete(): Reservation {
    return this.changeStatus(ReservationStatus.COMPLETED);
  }

  noShow(): Reservation {
    return this.changeStatus(ReservationStatus.NO_SHOW);
  }

  private static generateConfirmationCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }
}
