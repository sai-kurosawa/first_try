import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsEmail,
  IsNotEmpty,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StoreHoursDto } from '../../store/dto/store.dto';
import { ReservationStatus } from '../../../domain/reservation/reservation.entity';

export class GetSessionsQueryDto {
  @ApiPropertyOptional({ type: 'string', description: 'スケジュールIDでフィルタリング' })
  @IsString()
  @IsOptional()
  scheduleId?: string;

  @ApiPropertyOptional({ type: 'string', description: 'コースIDでフィルタリング' })
  @IsString()
  @IsOptional()
  courseId?: string;

  @ApiPropertyOptional({
    type: 'string',
    description: '開始日時（ISO 8601形式）以降の予約枠を取得',
  })
  @IsString()
  @IsOptional()
  startTimeFrom?: string;

  @ApiPropertyOptional({
    type: 'string',
    description: '開始日時（ISO 8601形式）以前の予約枠を取得',
  })
  @IsString()
  @IsOptional()
  startTimeTo?: string;
}

export class CreateReservationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  participantCount: number;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
  customerEmail: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  customerPhone?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  customerNameKana?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  customerGender?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  customerBirthDate?: string;

  @ApiPropertyOptional({ type: 'number' })
  @IsInt()
  @IsOptional()
  @Min(0)
  @Max(120)
  customerAge?: number;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  referralSource?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  referralSourceOther?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  purpose?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  purposeOther?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ type: 'boolean', default: false })
  @IsOptional()
  @IsBoolean()
  isOptIn?: boolean;

  @ApiPropertyOptional({ type: 'object' })
  @IsOptional()
  selectedOptions?: Record<string, unknown>;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  utmSource?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  utmMedium?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  utmCampaign?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  utmContent?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  utmTerm?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  fingerprintId?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  visitSessionId?: string;
}

export class PublicOrganizationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional({ type: 'string' })
  logo?: string;

  @ApiPropertyOptional({ type: 'string' })
  siteName?: string;

  @ApiPropertyOptional({ type: 'string' })
  description?: string;

  @ApiPropertyOptional({ type: 'string' })
  imageUrl?: string;
}

export class PublicStoreResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Email addresses',
    example: ['store@example.com', 'contact@example.com'],
  })
  email?: string[];

  @ApiPropertyOptional({ type: 'string' })
  postalCode?: string;

  @ApiPropertyOptional({ type: 'string' })
  prefecture?: string;

  @ApiPropertyOptional({ type: 'string' })
  address?: string;

  @ApiPropertyOptional({ type: 'string' })
  phone?: string;

  @ApiPropertyOptional({ type: 'string' })
  logo?: string;

  @ApiPropertyOptional({ type: 'string' })
  siteName?: string;

  @ApiPropertyOptional({ type: 'string' })
  description?: string;

  @ApiPropertyOptional({ type: 'string' })
  imageUrl?: string;

  @ApiPropertyOptional({ type: 'string', description: 'Course list image URL' })
  courseListImageUrl?: string;

  @ApiPropertyOptional({ type: 'string', description: 'Course list description' })
  courseListDescription?: string;

  @ApiPropertyOptional({ type: 'string', description: 'Main color (hex format, e.g., #FF5733)' })
  mainColor?: string;

  @ApiPropertyOptional({
    type: 'string',
    description: 'Return URL (URL to redirect back to LP/HP)',
  })
  returnUrl?: string;

  @ApiPropertyOptional({
    type: 'string',
    description: 'Contact / inquiry URL (shown in public footer)',
  })
  contactUrl?: string;

  @ApiPropertyOptional({ type: 'string', description: 'GA4 Measurement ID (e.g., G-XXXXXXXXXX)' })
  ga4MeasurementId?: string;

  @ApiPropertyOptional({ type: 'string', description: 'GTM Container ID (e.g., GTM-XXXXXXX)' })
  gtmContainerId?: string;

  @ApiPropertyOptional({ type: 'string', description: 'Meta (Facebook) Pixel ID' })
  metaPixelId?: string;

  @ApiPropertyOptional({
    type: 'string',
    description: 'Custom script (embedded on all public pages)',
  })
  customScript?: string;

  @ApiPropertyOptional({
    type: 'string',
    description: 'Conversion script (embedded on booking complete page only)',
  })
  conversionScript?: string;

  @ApiPropertyOptional({ type: StoreHoursDto })
  hours?: StoreHoursDto;

  @ApiPropertyOptional({ type: 'string', description: 'Start time (HH:mm format)' })
  startTime?: string;

  @ApiPropertyOptional({ type: 'string', description: 'End time (HH:mm format)' })
  endTime?: string;

  @ApiPropertyOptional({
    type: 'number',
    description: 'Calendar slot minutes (15, 30, or 60)',
    default: 15,
  })
  calendarSlotMinutes?: number;
}

export class PublicCourseResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  storeId: string;

  @ApiPropertyOptional()
  categoryId?: string;

  @ApiProperty()
  rank: number;

  @ApiProperty()
  capacity: number;

  @ApiProperty()
  duration: number;

  @ApiProperty()
  basePrice: number;

  @ApiPropertyOptional()
  requirements?: string;

  @ApiPropertyOptional()
  itemsToBring?: string;

  @ApiPropertyOptional()
  notes?: string;

  @ApiPropertyOptional()
  imageUrl?: string;

  @ApiPropertyOptional()
  videoUrl?: string;

  @ApiPropertyOptional({ description: 'コース一覧用画像URL' })
  courseListImageUrl?: string;

  @ApiPropertyOptional({ description: 'コース一覧用説明' })
  courseListDescription?: string;

  @ApiProperty()
  isActive: boolean;

  @ApiPropertyOptional()
  validStartAt?: Date;

  @ApiPropertyOptional()
  validEndAt?: Date;

  @ApiProperty()
  isCancellable: boolean;

  @ApiPropertyOptional()
  cancelHours?: number;

  @ApiPropertyOptional()
  acceptStartDays?: number;

  @ApiPropertyOptional()
  acceptHours?: number;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'object' },
    description: '予約時の入力項目設定',
  })
  reservationFormFields?: Array<{
    label: string;
    type: string;
    required: boolean;
    options?: string;
  }> | null;

  @ApiPropertyOptional({ type: 'string', description: '予約入力画面説明' })
  bookingPageDescription?: string;

  @ApiPropertyOptional({ type: 'boolean' })
  showName?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showNameKana?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showGender?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showBirthDate?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showAge?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showPhone?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showNotes?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showReferralSource?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showPurpose?: boolean;

  @ApiPropertyOptional({ type: 'boolean' })
  showParticipantCount?: boolean;
}

export class PublicCategoryResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  storeId: string;

  @ApiProperty()
  rank: number;

  @ApiPropertyOptional()
  validStartAt?: Date | null;

  @ApiPropertyOptional()
  validEndAt?: Date | null;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class PublicHolidayResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  date: Date;
}

export class PublicSessionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  scheduleId: string;

  @ApiProperty()
  courseId: string;

  @ApiProperty()
  storeId: string;

  @ApiProperty()
  courseName: string;

  @ApiProperty()
  storeName: string;

  @ApiProperty()
  startAt: Date;

  @ApiProperty()
  endAt: Date;

  @ApiProperty()
  capacity: number;

  @ApiProperty({ description: '現在の参加人数' })
  currentParticipantCount: number;

  @ApiProperty({ description: '予約可能フラグ' })
  isReservable: boolean;
}

export class CreateAccessLogDto {
  @ApiProperty({ description: 'Fingerprint ID' })
  @IsString()
  @IsNotEmpty()
  fingerprintId: string;

  @ApiProperty({ description: 'Visit Session ID' })
  @IsString()
  @IsNotEmpty()
  visitSessionId: string;

  @ApiProperty({ description: 'URL' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiPropertyOptional({ description: 'Referrer' })
  @IsOptional()
  @IsString()
  referrer?: string;

  @ApiPropertyOptional({ description: 'UTM Source' })
  @IsOptional()
  @IsString()
  utmSource?: string;

  @ApiPropertyOptional({ description: 'UTM Medium' })
  @IsOptional()
  @IsString()
  utmMedium?: string;

  @ApiPropertyOptional({ description: 'UTM Campaign' })
  @IsOptional()
  @IsString()
  utmCampaign?: string;

  @ApiProperty({ description: 'User Agent' })
  @IsString()
  @IsNotEmpty()
  userAgent: string;

  @ApiPropertyOptional({ description: 'Browser' })
  @IsOptional()
  @IsString()
  browser?: string;

  @ApiPropertyOptional({ description: 'OS' })
  @IsOptional()
  @IsString()
  os?: string;

  @ApiPropertyOptional({ description: 'Device (mobile, desktop, tablet)' })
  @IsOptional()
  @IsString()
  device?: string;

  @ApiPropertyOptional({ description: 'IP Address' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({ description: 'Event Type', default: 'pageview' })
  @IsOptional()
  @IsString()
  eventType?: string;

  @ApiPropertyOptional({ description: 'Event Target' })
  @IsOptional()
  @IsString()
  eventTarget?: string;
}

export class GetReservationQueryDto {
  @ApiProperty({ description: 'Confirmation code' })
  @IsString()
  @IsNotEmpty()
  confirmationCode: string;
}

export class CancelReservationDto {
  @ApiProperty({ description: 'Confirmation code' })
  @IsString()
  @IsNotEmpty()
  confirmationCode: string;
}

export class ValidateEmailQueryDto {
  @ApiProperty({ description: 'Email address to validate' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class ValidateEmailResponseDto {
  @ApiProperty({ description: 'Whether the email belongs to a banned customer' })
  isBanned: boolean;
}

export class PublicReservationResponseDto {
  @ApiProperty({ description: 'Reservation ID' })
  id: string;

  @ApiProperty({ description: 'Session ID' })
  sessionId: string;

  @ApiPropertyOptional({ description: 'Name' })
  name?: string;

  @ApiProperty({ description: 'Email' })
  email: string;

  @ApiPropertyOptional({ description: 'Phone' })
  phone?: string;

  @ApiPropertyOptional({ description: 'Name Kana' })
  nameKana?: string;

  @ApiPropertyOptional({ description: 'Gender' })
  gender?: string;

  @ApiPropertyOptional({ description: 'Birth Date' })
  birthDate?: Date;

  @ApiPropertyOptional({ description: 'Age' })
  age?: number;

  @ApiPropertyOptional({ description: 'Notes' })
  notes?: string;

  @ApiPropertyOptional({ description: 'Referral Source' })
  referralSource?: string;

  @ApiPropertyOptional({ description: 'Referral Source Other' })
  referralSourceOther?: string;

  @ApiPropertyOptional({ description: 'Purpose' })
  purpose?: string;

  @ApiPropertyOptional({ description: 'Purpose Other' })
  purposeOther?: string;

  @ApiProperty({ description: 'Opt-in for marketing' })
  isOptIn: boolean;

  @ApiProperty({ description: 'Schedule ID' })
  scheduleId: string;

  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Course name' })
  courseName: string;

  @ApiProperty({ description: 'Store ID' })
  storeId: string;

  @ApiProperty({ description: 'Store name' })
  storeName: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Number of participants' })
  participantCount: number;

  @ApiProperty({ description: 'Status', enum: ReservationStatus })
  status: ReservationStatus;

  @ApiProperty({ description: 'Confirmation code' })
  confirmationCode: string;

  @ApiPropertyOptional({ description: 'Selected options' })
  selectedOptions?: Record<string, unknown> | null;

  @ApiProperty({ description: 'Session start time' })
  sessionStartAt: Date;

  @ApiProperty({ description: 'Session end time' })
  sessionEndAt: Date;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  constructor(partial: Partial<PublicReservationResponseDto>) {
    Object.assign(this, partial);
  }
}
