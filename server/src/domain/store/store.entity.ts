import { randomUUID } from 'crypto';
import { StoreEmails } from './store-emails.vo';

export interface StoreHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  holiday?: string;
}

interface CreateStoreProps {
  code: string;
  name: string;
  organizationId: string;
  email?: string | string[];
  postalCode?: string;
  prefecture?: string;
  address?: string;
  phone?: string;
  logo?: string;
  siteName?: string;
  description?: string;
  imageUrl?: string;
  courseListImageUrl?: string;
  courseListDescription?: string;
  mainColor?: string;
  returnUrl?: string;
  contactUrl?: string;
  ga4MeasurementId?: string;
  gtmContainerId?: string;
  metaPixelId?: string;
  customScript?: string;
  conversionScript?: string;
  isActive?: boolean;
  hours?: StoreHours;
  startTime?: string;
  endTime?: string;
  calendarSlotMinutes?: number;
}

interface ReconstituteStoreProps {
  id: string;
  code: string;
  name: string;
  organizationId: string;
  email?: string | null;
  postalCode?: string | null;
  prefecture?: string | null;
  address?: string | null;
  phone?: string | null;
  logo?: string | null;
  siteName?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  courseListImageUrl?: string | null;
  courseListDescription?: string | null;
  mainColor?: string | null;
  returnUrl?: string | null;
  contactUrl?: string | null;
  ga4MeasurementId?: string | null;
  gtmContainerId?: string | null;
  metaPixelId?: string | null;
  customScript?: string | null;
  conversionScript?: string | null;
  isActive: boolean;
  hours?: StoreHours | null;
  startTime?: string | null;
  endTime?: string | null;
  calendarSlotMinutes?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Store {
  private readonly _id: string;
  private readonly _code: string;
  private readonly _name: string;
  private readonly _organizationId: string;
  private readonly _emails: StoreEmails | null;
  private readonly _postalCode?: string | null;
  private readonly _prefecture?: string | null;
  private readonly _address?: string | null;
  private readonly _phone?: string | null;
  private readonly _logo?: string | null;
  private readonly _siteName?: string | null;
  private readonly _description?: string | null;
  private readonly _imageUrl?: string | null;
  private readonly _courseListImageUrl?: string | null;
  private readonly _courseListDescription?: string | null;
  private readonly _mainColor?: string | null;
  private readonly _returnUrl?: string | null;
  private readonly _contactUrl?: string | null;
  private readonly _ga4MeasurementId?: string | null;
  private readonly _gtmContainerId?: string | null;
  private readonly _metaPixelId?: string | null;
  private readonly _customScript?: string | null;
  private readonly _conversionScript?: string | null;
  private readonly _isActive: boolean;
  private readonly _hours?: StoreHours | null;
  private readonly _startTime?: string | null;
  private readonly _endTime?: string | null;
  private readonly _calendarSlotMinutes?: number | null;
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  private constructor(props: ReconstituteStoreProps) {
    this._id = props.id;
    this._code = props.code;
    this._name = props.name;
    this._organizationId = props.organizationId;
    this._emails = StoreEmails.fromCommaSeparated(props.email);
    this._postalCode = props.postalCode;
    this._prefecture = props.prefecture;
    this._address = props.address;
    this._phone = props.phone;
    this._logo = props.logo;
    this._siteName = props.siteName;
    this._description = props.description;
    this._imageUrl = props.imageUrl;
    this._courseListImageUrl = props.courseListImageUrl;
    this._courseListDescription = props.courseListDescription;
    this._mainColor = props.mainColor;
    this._returnUrl = props.returnUrl;
    this._contactUrl = props.contactUrl;
    this._ga4MeasurementId = props.ga4MeasurementId;
    this._gtmContainerId = props.gtmContainerId;
    this._metaPixelId = props.metaPixelId;
    this._customScript = props.customScript;
    this._conversionScript = props.conversionScript;
    this._isActive = props.isActive;
    this._hours = props.hours;
    this._startTime = props.startTime;
    this._endTime = props.endTime;
    this._calendarSlotMinutes = props.calendarSlotMinutes;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CreateStoreProps): Store {
    if (!props.code || props.code.trim().length === 0) {
      throw new Error('Store code cannot be empty');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('Store name cannot be empty');
    }

    // Normalize empty strings to null before time comparison
    const normalizedStartTime = props.startTime && props.startTime.trim() ? props.startTime : null;
    const normalizedEndTime = props.endTime && props.endTime.trim() ? props.endTime : null;

    if (normalizedStartTime && normalizedEndTime) {
      // HH:mm形式の文字列を比較
      const startMinutes = Store.timeStringToMinutes(normalizedStartTime);
      const endMinutes = Store.timeStringToMinutes(normalizedEndTime);
      if (startMinutes >= endMinutes) {
        throw new Error('Start time must be before end time');
      }
    }

    const now = new Date();

    // email配列をカンマ区切り文字列に変換
    let emailString: string | null = null;
    if (props.email) {
      if (Array.isArray(props.email)) {
        const emails = StoreEmails.create(props.email);
        emailString = emails.isEmpty() ? null : emails.toCommaSeparated();
      } else {
        emailString = props.email;
      }
    }

    return new Store({
      id: randomUUID(),
      code: props.code.trim(),
      name: props.name.trim(),
      organizationId: props.organizationId,
      email: emailString,
      postalCode: props.postalCode || null,
      prefecture: props.prefecture || null,
      address: props.address || null,
      phone: props.phone || null,
      logo: props.logo || null,
      siteName: props.siteName || null,
      description: props.description || null,
      imageUrl: props.imageUrl || null,
      courseListImageUrl: props.courseListImageUrl || null,
      courseListDescription: props.courseListDescription || null,
      mainColor: props.mainColor || null,
      returnUrl: props.returnUrl || null,
      contactUrl: props.contactUrl || null,
      ga4MeasurementId: props.ga4MeasurementId || null,
      gtmContainerId: props.gtmContainerId || null,
      metaPixelId: props.metaPixelId || null,
      customScript: props.customScript || null,
      conversionScript: props.conversionScript || null,
      isActive: props.isActive ?? true,
      hours: props.hours || null,
      startTime: normalizedStartTime,
      endTime: normalizedEndTime,
      calendarSlotMinutes: props.calendarSlotMinutes ?? 15,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteStoreProps): Store {
    return new Store(props);
  }

  update(props: {
    code?: string;
    name?: string;
    email?: string | string[];
    postalCode?: string;
    prefecture?: string;
    address?: string;
    phone?: string;
    logo?: string;
    siteName?: string;
    description?: string;
    imageUrl?: string;
    courseListImageUrl?: string;
    courseListDescription?: string;
    mainColor?: string;
    returnUrl?: string;
    contactUrl?: string;
    ga4MeasurementId?: string;
    gtmContainerId?: string;
    metaPixelId?: string;
    customScript?: string;
    conversionScript?: string;
    isActive?: boolean;
    hours?: StoreHours;
    startTime?: string;
    endTime?: string;
    calendarSlotMinutes?: number;
  }): Store {
    const newCode = props.code !== undefined ? props.code : this._code;
    const newName = props.name !== undefined ? props.name : this._name;

    if (!newCode || newCode.trim().length === 0) {
      throw new Error('Store code cannot be empty');
    }
    if (!newName || newName.trim().length === 0) {
      throw new Error('Store name cannot be empty');
    }

    // Normalize empty or whitespace-only strings to null before time comparison
    const rawStartTime = props.startTime !== undefined ? props.startTime : this._startTime;
    const rawEndTime = props.endTime !== undefined ? props.endTime : this._endTime;
    const startTime =
      rawStartTime && typeof rawStartTime === 'string' && rawStartTime.trim()
        ? rawStartTime.trim()
        : null;
    const endTime =
      rawEndTime && typeof rawEndTime === 'string' && rawEndTime.trim() ? rawEndTime.trim() : null;

    if (startTime && endTime) {
      // HH:mm形式の文字列を比較
      const startMinutes = Store.timeStringToMinutes(startTime);
      const endMinutes = Store.timeStringToMinutes(endTime);
      if (startMinutes >= endMinutes) {
        throw new Error('Start time must be before end time');
      }
    }

    // email配列をカンマ区切り文字列に変換
    let emailString: string | null | undefined;
    if (props.email !== undefined) {
      if (Array.isArray(props.email)) {
        const emails = StoreEmails.create(props.email);
        emailString = emails.isEmpty() ? null : emails.toCommaSeparated();
      } else {
        emailString = props.email;
      }
    } else {
      emailString = this._emails?.toCommaSeparated() ?? null;
    }

    return new Store({
      id: this._id,
      code: newCode.trim(),
      name: newName.trim(),
      organizationId: this._organizationId,
      email: emailString,
      postalCode: props.postalCode !== undefined ? props.postalCode : this._postalCode,
      prefecture: props.prefecture !== undefined ? props.prefecture : this._prefecture,
      address: props.address !== undefined ? props.address : this._address,
      phone: props.phone !== undefined ? props.phone : this._phone,
      logo: props.logo !== undefined ? props.logo : this._logo,
      siteName: props.siteName !== undefined ? props.siteName : this._siteName,
      description: props.description !== undefined ? props.description : this._description,
      imageUrl: props.imageUrl !== undefined ? props.imageUrl : this._imageUrl,
      courseListImageUrl:
        props.courseListImageUrl !== undefined
          ? props.courseListImageUrl
          : this._courseListImageUrl,
      courseListDescription:
        props.courseListDescription !== undefined
          ? props.courseListDescription
          : this._courseListDescription,
      mainColor: props.mainColor !== undefined ? props.mainColor : this._mainColor,
      returnUrl: props.returnUrl !== undefined ? props.returnUrl : this._returnUrl,
      contactUrl: props.contactUrl !== undefined ? props.contactUrl : this._contactUrl,
      ga4MeasurementId:
        props.ga4MeasurementId !== undefined ? props.ga4MeasurementId : this._ga4MeasurementId,
      gtmContainerId:
        props.gtmContainerId !== undefined ? props.gtmContainerId : this._gtmContainerId,
      metaPixelId: props.metaPixelId !== undefined ? props.metaPixelId : this._metaPixelId,
      customScript: props.customScript !== undefined ? props.customScript : this._customScript,
      conversionScript:
        props.conversionScript !== undefined ? props.conversionScript : this._conversionScript,
      isActive: props.isActive !== undefined ? props.isActive : this._isActive,
      hours: props.hours !== undefined ? props.hours : this._hours,
      startTime: startTime,
      endTime: endTime,
      calendarSlotMinutes:
        props.calendarSlotMinutes !== undefined
          ? props.calendarSlotMinutes
          : this._calendarSlotMinutes,
      createdAt: this._createdAt,
      updatedAt: new Date(),
    });
  }

  private static timeStringToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  get id(): string {
    return this._id;
  }
  get code(): string {
    return this._code;
  }
  get name(): string {
    return this._name;
  }
  get organizationId(): string {
    return this._organizationId;
  }
  /**
   * メールアドレスをカンマ区切り文字列で取得（後方互換性・DB保存用）
   */
  get email(): string | null {
    return this._emails?.toCommaSeparated() ?? null;
  }
  /**
   * メールアドレスを配列で取得
   */
  get emails(): readonly string[] {
    return this._emails?.values ?? [];
  }
  get postalCode(): string | null | undefined {
    return this._postalCode;
  }
  get prefecture(): string | null | undefined {
    return this._prefecture;
  }
  get address(): string | null | undefined {
    return this._address;
  }
  get phone(): string | null | undefined {
    return this._phone;
  }
  get logo(): string | null | undefined {
    return this._logo;
  }
  get siteName(): string | null | undefined {
    return this._siteName;
  }
  get description(): string | null | undefined {
    return this._description;
  }
  get imageUrl(): string | null | undefined {
    return this._imageUrl;
  }
  get courseListImageUrl(): string | null | undefined {
    return this._courseListImageUrl;
  }
  get courseListDescription(): string | null | undefined {
    return this._courseListDescription;
  }
  get mainColor(): string | null | undefined {
    return this._mainColor;
  }
  get returnUrl(): string | null | undefined {
    return this._returnUrl;
  }
  get contactUrl(): string | null | undefined {
    return this._contactUrl;
  }
  get ga4MeasurementId(): string | null | undefined {
    return this._ga4MeasurementId;
  }
  get gtmContainerId(): string | null | undefined {
    return this._gtmContainerId;
  }
  get metaPixelId(): string | null | undefined {
    return this._metaPixelId;
  }
  get customScript(): string | null | undefined {
    return this._customScript;
  }
  get conversionScript(): string | null | undefined {
    return this._conversionScript;
  }
  get isActive(): boolean {
    return this._isActive;
  }
  get hours(): StoreHours | null | undefined {
    return this._hours;
  }
  get startTime(): string | null | undefined {
    return this._startTime;
  }
  get endTime(): string | null | undefined {
    return this._endTime;
  }
  get calendarSlotMinutes(): number | null | undefined {
    return this._calendarSlotMinutes;
  }
  get createdAt(): Date {
    return this._createdAt;
  }
  get updatedAt(): Date {
    return this._updatedAt;
  }
}
