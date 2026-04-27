export interface CreateCourseProps {
  name: string;
  description: string;
  categoryId?: string;
  storeId: string;
  capacity: number;
  duration: number;
  basePrice: number;
  organizationId: string;
  rank?: number;
  requirements?: string;
  itemsToBring?: string;
  notes?: string;
  imageUrl?: string;
  videoUrl?: string;
  courseListImageUrl?: string;
  courseListDescription?: string;
  isActive?: boolean;
  validStartAt?: Date;
  validEndAt?: Date;
  isCancellable?: boolean;
  cancelHours?: number;
  acceptStartDays?: number;
  acceptHours?: number;
  reservationFormFields?: Record<string, unknown> | null;
  bookingPageDescription?: string;
  confirmationMailTemplateId?: string;
  cancelMailTemplateId?: string;
  showName?: boolean;
  showNameKana?: boolean;
  showGender?: boolean;
  showBirthDate?: boolean;
  showAge?: boolean;
  showPhone?: boolean;
  showNotes?: boolean;
  showReferralSource?: boolean;
  showPurpose?: boolean;
  showParticipantCount?: boolean;
}

export interface ReconstituteCourseProps extends Omit<CreateCourseProps, 'isActive'> {
  id: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Course {
  constructor(private readonly props: ReconstituteCourseProps) {}

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string {
    return this.props.description;
  }

  get categoryId(): string | undefined {
    return this.props.categoryId;
  }

  get storeId(): string {
    return this.props.storeId;
  }

  get rank(): number {
    return this.props.rank ?? 0;
  }

  get capacity(): number {
    return this.props.capacity;
  }

  get duration(): number {
    return this.props.duration;
  }

  get basePrice(): number {
    return this.props.basePrice;
  }

  get organizationId(): string {
    return this.props.organizationId;
  }

  get requirements(): string | undefined {
    return this.props.requirements;
  }

  get itemsToBring(): string | undefined {
    return this.props.itemsToBring;
  }

  get notes(): string | undefined {
    return this.props.notes;
  }

  get imageUrl(): string | undefined {
    return this.props.imageUrl;
  }

  get videoUrl(): string | undefined {
    return this.props.videoUrl;
  }

  get courseListImageUrl(): string | undefined {
    return this.props.courseListImageUrl;
  }

  get courseListDescription(): string | undefined {
    return this.props.courseListDescription;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get validStartAt(): Date | undefined {
    return this.props.validStartAt;
  }

  get validEndAt(): Date | undefined {
    return this.props.validEndAt;
  }

  get isCancellable(): boolean {
    return this.props.isCancellable ?? false;
  }

  get cancelHours(): number | undefined {
    return this.props.cancelHours;
  }

  get acceptStartDays(): number | undefined {
    return this.props.acceptStartDays;
  }

  get acceptHours(): number | undefined {
    return this.props.acceptHours;
  }

  get reservationFormFields(): Record<string, unknown> | null | undefined {
    return this.props.reservationFormFields;
  }

  get bookingPageDescription(): string | undefined {
    return this.props.bookingPageDescription;
  }

  get confirmationMailTemplateId(): string | undefined {
    return this.props.confirmationMailTemplateId;
  }

  get cancelMailTemplateId(): string | undefined {
    return this.props.cancelMailTemplateId;
  }

  get showName(): boolean {
    return this.props.showName ?? true;
  }

  get showNameKana(): boolean {
    return this.props.showNameKana ?? false;
  }

  get showGender(): boolean {
    return this.props.showGender ?? false;
  }

  get showBirthDate(): boolean {
    return this.props.showBirthDate ?? false;
  }

  get showAge(): boolean {
    return this.props.showAge ?? false;
  }

  get showPhone(): boolean {
    return this.props.showPhone ?? true;
  }

  get showNotes(): boolean {
    return this.props.showNotes ?? true;
  }

  get showReferralSource(): boolean {
    return this.props.showReferralSource ?? false;
  }

  get showPurpose(): boolean {
    return this.props.showPurpose ?? false;
  }

  get showParticipantCount(): boolean {
    return this.props.showParticipantCount ?? true;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  static create(props: CreateCourseProps): Course {
    if (props.validStartAt && props.validEndAt && props.validStartAt > props.validEndAt) {
      throw new Error('Valid start date must be before valid end date');
    }

    return new Course({
      ...props,
      id: crypto.randomUUID(),
      rank: props.rank ?? 0,
      isActive: props.isActive ?? true,
      isCancellable: props.isCancellable ?? false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static reconstitute(props: ReconstituteCourseProps): Course {
    return new Course(props);
  }

  update(props: Partial<Omit<CreateCourseProps, 'organizationId'>>): void {
    const validStartAt =
      props.validStartAt !== undefined ? props.validStartAt : this.props.validStartAt;
    const validEndAt = props.validEndAt !== undefined ? props.validEndAt : this.props.validEndAt;

    if (validStartAt && validEndAt && validStartAt > validEndAt) {
      throw new Error('Valid start date must be before valid end date');
    }

    Object.assign(this.props, props);
    this.props.updatedAt = new Date();
  }
}
