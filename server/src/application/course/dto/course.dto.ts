import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsDateString,
  IsArray,
  ValidateNested,
  Min,
  ValidateIf,
  IsNotEmpty,
  IsInt,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ReservationFormFieldDto } from './reservation-form-field.dto';
import { ScheduleResponseDto } from '../../schedule/dto/schedule.dto';

export class ReminderMailTemplateDto {
  @ApiProperty()
  @IsUUID()
  mailTemplateId: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  hoursBefore: number;
}

export class ScheduleInputDto {
  @ApiPropertyOptional({ description: 'Schedule ID (for update, optional for create)' })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Start time (HH:mm format, 24:00 allowed)' })
  @IsString()
  @Matches(/^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/, {
    message: 'Start time must be in HH:mm format (e.g., 09:00)',
  })
  startTime: string;

  @ApiProperty({ description: 'End time (HH:mm format, 24:00 allowed)' })
  @IsString()
  @Matches(/^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/, {
    message: 'End time must be in HH:mm format (e.g., 10:00)',
  })
  endTime: string;

  @ApiPropertyOptional({ description: 'Recurrence pattern' })
  @IsOptional()
  @IsString()
  recurrencePattern?: string;

  @ApiPropertyOptional({ description: 'Recurrence start date' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.recurrenceStartAt;
    return value !== '' && value != null && value !== undefined;
  })
  @IsDateString()
  recurrenceStartAt?: string;

  @ApiPropertyOptional({ description: 'Recurrence end date' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.recurrenceEndAt;
    return value !== '' && value != null && value !== undefined;
  })
  @IsDateString()
  recurrenceEndAt?: string;

  @ApiPropertyOptional({ description: 'Recurrence count' })
  @IsOptional()
  @IsInt()
  @Min(1)
  recurrenceCount?: number;

  @ApiPropertyOptional({ description: 'Exception dates' })
  @IsOptional()
  @IsString()
  exceptionDates?: string;
}

export class CreateCourseDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty()
  @IsUUID()
  storeId: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  capacity: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  duration: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  basePrice: number;

  @ApiPropertyOptional({ description: 'Rank for sorting', example: 0, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rank?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itemsToBring?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiPropertyOptional({ description: 'コース一覧用画像URL' })
  @IsOptional()
  @IsString()
  courseListImageUrl?: string;

  @ApiPropertyOptional({ description: 'コース一覧用説明' })
  @IsOptional()
  @IsString()
  courseListDescription?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((o) => o.validStartAt !== '' && o.validStartAt != null)
  @IsDateString()
  validStartAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((o) => o.validEndAt !== '' && o.validEndAt != null)
  @IsDateString()
  validEndAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isCancellable?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  cancelHours?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  acceptStartDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  acceptHours?: number;

  @ApiPropertyOptional({
    type: [ReservationFormFieldDto],
    description: '予約時の入力項目設定',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReservationFormFieldDto)
  reservationFormFields?: ReservationFormFieldDto[];

  @ApiPropertyOptional({ description: '予約入力画面説明' })
  @IsOptional()
  @IsString()
  bookingPageDescription?: string;

  @ApiPropertyOptional({ description: 'お名前を表示' })
  @IsOptional()
  @IsBoolean()
  showName?: boolean;

  @ApiPropertyOptional({ description: 'お名前(カナ)を表示' })
  @IsOptional()
  @IsBoolean()
  showNameKana?: boolean;

  @ApiPropertyOptional({ description: '性別を表示' })
  @IsOptional()
  @IsBoolean()
  showGender?: boolean;

  @ApiPropertyOptional({ description: '生年月日を表示' })
  @IsOptional()
  @IsBoolean()
  showBirthDate?: boolean;

  @ApiPropertyOptional({ description: '年齢を表示' })
  @IsOptional()
  @IsBoolean()
  showAge?: boolean;

  @ApiPropertyOptional({ description: '電話番号を表示' })
  @IsOptional()
  @IsBoolean()
  showPhone?: boolean;

  @ApiPropertyOptional({ description: '備考欄を表示' })
  @IsOptional()
  @IsBoolean()
  showNotes?: boolean;

  @ApiPropertyOptional({ description: '「何を見て」を表示' })
  @IsOptional()
  @IsBoolean()
  showReferralSource?: boolean;

  @ApiPropertyOptional({ description: '「目的」を表示' })
  @IsOptional()
  @IsBoolean()
  showPurpose?: boolean;

  @ApiPropertyOptional({ description: '参加人数を表示' })
  @IsOptional()
  @IsBoolean()
  showParticipantCount?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  confirmationMailTemplateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  cancelMailTemplateId?: string;

  @ApiPropertyOptional({
    type: [ReminderMailTemplateDto],
    description: 'リマインダーメールテンプレートの配列',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReminderMailTemplateDto)
  reminderMailTemplates?: ReminderMailTemplateDto[];

  @ApiPropertyOptional({
    type: [ScheduleInputDto],
    description: 'スケジュールの配列',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleInputDto)
  schedules?: ScheduleInputDto[];
}

export class UpdateCourseDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  duration?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  basePrice?: number;

  @ApiPropertyOptional({ description: 'Rank for sorting', example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rank?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itemsToBring?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiPropertyOptional({ description: 'コース一覧用画像URL' })
  @IsOptional()
  @IsString()
  courseListImageUrl?: string;

  @ApiPropertyOptional({ description: 'コース一覧用説明' })
  @IsOptional()
  @IsString()
  courseListDescription?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((o) => o.validStartAt !== '' && o.validStartAt != null)
  @IsDateString()
  validStartAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((o) => o.validEndAt !== '' && o.validEndAt != null)
  @IsDateString()
  validEndAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isCancellable?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  cancelHours?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  acceptStartDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  acceptHours?: number;

  @ApiPropertyOptional({
    type: [ReservationFormFieldDto],
    description: '予約時の入力項目設定',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReservationFormFieldDto)
  reservationFormFields?: ReservationFormFieldDto[];

  @ApiPropertyOptional({ description: '予約入力画面説明' })
  @IsOptional()
  @IsString()
  bookingPageDescription?: string;

  @ApiPropertyOptional({ description: 'お名前を表示' })
  @IsOptional()
  @IsBoolean()
  showName?: boolean;

  @ApiPropertyOptional({ description: 'お名前(カナ)を表示' })
  @IsOptional()
  @IsBoolean()
  showNameKana?: boolean;

  @ApiPropertyOptional({ description: '性別を表示' })
  @IsOptional()
  @IsBoolean()
  showGender?: boolean;

  @ApiPropertyOptional({ description: '生年月日を表示' })
  @IsOptional()
  @IsBoolean()
  showBirthDate?: boolean;

  @ApiPropertyOptional({ description: '年齢を表示' })
  @IsOptional()
  @IsBoolean()
  showAge?: boolean;

  @ApiPropertyOptional({ description: '電話番号を表示' })
  @IsOptional()
  @IsBoolean()
  showPhone?: boolean;

  @ApiPropertyOptional({ description: '備考欄を表示' })
  @IsOptional()
  @IsBoolean()
  showNotes?: boolean;

  @ApiPropertyOptional({ description: '「何を見て」を表示' })
  @IsOptional()
  @IsBoolean()
  showReferralSource?: boolean;

  @ApiPropertyOptional({ description: '「目的」を表示' })
  @IsOptional()
  @IsBoolean()
  showPurpose?: boolean;

  @ApiPropertyOptional({ description: '参加人数を表示' })
  @IsOptional()
  @IsBoolean()
  showParticipantCount?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  confirmationMailTemplateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  cancelMailTemplateId?: string;

  @ApiPropertyOptional({
    type: [ReminderMailTemplateDto],
    description: 'リマインダーメールテンプレートの配列',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReminderMailTemplateDto)
  reminderMailTemplates?: ReminderMailTemplateDto[];

  @ApiPropertyOptional({
    type: [ScheduleInputDto],
    description: 'スケジュールの配列',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleInputDto)
  schedules?: ScheduleInputDto[];
}

export class CourseResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiPropertyOptional()
  categoryId?: string;

  @ApiPropertyOptional()
  categoryName?: string;

  @ApiProperty()
  storeId: string;

  @ApiPropertyOptional()
  storeName?: string;

  @ApiProperty()
  rank: number;

  @ApiProperty()
  capacity: number;

  @ApiProperty()
  duration: number;

  @ApiProperty()
  basePrice: number;

  @ApiProperty()
  organizationId: string;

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
    type: [ReservationFormFieldDto],
    description: '予約時の入力項目設定',
  })
  reservationFormFields?: ReservationFormFieldDto[] | null;

  @ApiPropertyOptional({ description: '予約入力画面説明' })
  bookingPageDescription?: string;

  @ApiPropertyOptional({ description: 'お名前を表示' })
  showName?: boolean;

  @ApiPropertyOptional({ description: 'お名前(カナ)を表示' })
  showNameKana?: boolean;

  @ApiPropertyOptional({ description: '性別を表示' })
  showGender?: boolean;

  @ApiPropertyOptional({ description: '生年月日を表示' })
  showBirthDate?: boolean;

  @ApiPropertyOptional({ description: '年齢を表示' })
  showAge?: boolean;

  @ApiPropertyOptional({ description: '電話番号を表示' })
  showPhone?: boolean;

  @ApiPropertyOptional({ description: '備考欄を表示' })
  showNotes?: boolean;

  @ApiPropertyOptional({ description: '「何を見て」を表示' })
  showReferralSource?: boolean;

  @ApiPropertyOptional({ description: '「目的」を表示' })
  showPurpose?: boolean;

  @ApiPropertyOptional({ description: '参加人数を表示' })
  showParticipantCount?: boolean;

  @ApiPropertyOptional()
  confirmationMailTemplateId?: string;

  @ApiPropertyOptional()
  cancelMailTemplateId?: string;

  @ApiPropertyOptional({
    type: [ReminderMailTemplateDto],
    description: 'リマインダーメールテンプレートの配列',
  })
  reminderMailTemplates?: ReminderMailTemplateDto[];

  @ApiPropertyOptional({
    type: [ScheduleResponseDto],
    description: 'スケジュールの配列',
  })
  schedules?: ScheduleResponseDto[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(partial: Partial<CourseResponseDto>) {
    Object.assign(this, partial);
  }
}

export class CourseFilterDto {
  @ApiPropertyOptional({ description: 'Course name match' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Store ID filter' })
  @IsUUID()
  @IsNotEmpty()
  storeId: string;

  @ApiPropertyOptional({ description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class GetCoursesQueryDto extends IntersectionType(PaginationQueryDto, CourseFilterDto) {}
