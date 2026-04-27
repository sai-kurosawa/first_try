import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsOptional,
  IsObject,
  IsEnum,
  Min,
  Max,
  IsBoolean,
  IsDateString,
  ValidateIf,
  IsNotEmpty,
} from 'class-validator';
import { ReservationStatus } from '../../../domain/reservation/reservation.entity';
import { CustomerStatus } from '../../../domain/customer/customer.entity';
import { ReservationEmailHistoryResponseDto } from './reservation-email-history.dto';
import { ReservationMemoResponseDto } from '../../reservation-memo/dto/reservation-memo.dto';

export class CreateReservationDto {
  @ApiProperty({ description: 'Session ID' })
  @IsString()
  sessionId: string;

  @ApiPropertyOptional({ description: 'Name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Email' })
  @IsString()
  email: string;

  @ApiPropertyOptional({ description: 'Phone' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Name Kana' })
  @IsOptional()
  @IsString()
  nameKana?: string;

  @ApiPropertyOptional({ description: 'Gender' })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({ description: 'Birth Date (ISO date)' })
  @IsOptional()
  @IsString()
  birthDate?: string;

  @ApiPropertyOptional({ description: 'Age (0-120)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  age?: number;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Referral Source' })
  @IsOptional()
  @IsString()
  referralSource?: string;

  @ApiPropertyOptional({ description: 'Referral Source Other' })
  @IsOptional()
  @IsString()
  referralSourceOther?: string;

  @ApiPropertyOptional({ description: 'Purpose' })
  @IsOptional()
  @IsString()
  purpose?: string;

  @ApiPropertyOptional({ description: 'Purpose Other' })
  @IsOptional()
  @IsString()
  purposeOther?: string;

  @ApiPropertyOptional({ description: 'Opt-in for marketing', default: false })
  @IsOptional()
  @IsBoolean()
  isOptIn?: boolean;

  @ApiProperty({ description: 'Number of participants' })
  @IsInt()
  @Min(1)
  participantCount: number;

  @ApiPropertyOptional({ description: 'Selected options' })
  @IsOptional()
  @IsObject()
  selectedOptions?: Record<string, unknown>;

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

  @ApiPropertyOptional({ description: 'UTM Content' })
  @IsOptional()
  @IsString()
  utmContent?: string;

  @ApiPropertyOptional({ description: 'UTM Term' })
  @IsOptional()
  @IsString()
  utmTerm?: string;

  @ApiPropertyOptional({ description: 'Fingerprint ID' })
  @IsOptional()
  @IsString()
  fingerprintId?: string;

  @ApiPropertyOptional({ description: 'Visit Session ID' })
  @IsOptional()
  @IsString()
  visitSessionId?: string;
}

export class UpdateReservationDto {
  @ApiPropertyOptional({ description: 'Name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Email' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: 'Phone' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Name Kana' })
  @IsOptional()
  @IsString()
  nameKana?: string;

  @ApiPropertyOptional({ description: 'Gender' })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({ description: 'Birth Date (ISO date)' })
  @IsOptional()
  @IsString()
  birthDate?: string;

  @ApiPropertyOptional({ description: 'Age (0-120)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  age?: number;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Referral Source' })
  @IsOptional()
  @IsString()
  referralSource?: string;

  @ApiPropertyOptional({ description: 'Referral Source Other' })
  @IsOptional()
  @IsString()
  referralSourceOther?: string;

  @ApiPropertyOptional({ description: 'Purpose' })
  @IsOptional()
  @IsString()
  purpose?: string;

  @ApiPropertyOptional({ description: 'Purpose Other' })
  @IsOptional()
  @IsString()
  purposeOther?: string;

  @ApiPropertyOptional({ description: 'Opt-in for marketing' })
  @IsOptional()
  @IsBoolean()
  isOptIn?: boolean;

  @ApiPropertyOptional({ description: 'Number of participants' })
  @IsOptional()
  @IsInt()
  @Min(1)
  participantCount?: number;

  @ApiPropertyOptional({ description: 'Status', enum: ReservationStatus })
  @IsOptional()
  @IsEnum(ReservationStatus)
  status?: ReservationStatus;

  @ApiPropertyOptional({ description: 'Selected options' })
  @IsOptional()
  @IsObject()
  selectedOptions?: Record<string, unknown>;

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

  @ApiPropertyOptional({ description: 'UTM Content' })
  @IsOptional()
  @IsString()
  utmContent?: string;

  @ApiPropertyOptional({ description: 'UTM Term' })
  @IsOptional()
  @IsString()
  utmTerm?: string;

  @ApiPropertyOptional({ description: 'Fingerprint ID' })
  @IsOptional()
  @IsString()
  fingerprintId?: string;

  @ApiPropertyOptional({ description: 'Visit Session ID' })
  @IsOptional()
  @IsString()
  visitSessionId?: string;
}

export class ReservationResponseDto {
  @ApiProperty({ description: 'Reservation ID' })
  id: string;

  @ApiProperty({ description: 'Session ID' })
  sessionId: string;

  @ApiProperty({ description: 'Customer ID' })
  customerId: string;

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

  @ApiPropertyOptional({ description: 'Course name' })
  courseName?: string;

  @ApiProperty({ description: 'Store ID' })
  storeId: string;

  @ApiPropertyOptional({ description: 'Store name' })
  storeName?: string;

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

  @ApiPropertyOptional({ description: 'UTM Source' })
  utmSource?: string;

  @ApiPropertyOptional({ description: 'UTM Medium' })
  utmMedium?: string;

  @ApiPropertyOptional({ description: 'UTM Campaign' })
  utmCampaign?: string;

  @ApiPropertyOptional({ description: 'UTM Content' })
  utmContent?: string;

  @ApiPropertyOptional({ description: 'UTM Term' })
  utmTerm?: string;

  @ApiPropertyOptional({ description: 'Fingerprint ID' })
  fingerprintId?: string;

  @ApiPropertyOptional({ description: 'Visit Session ID' })
  visitSessionId?: string;

  @ApiPropertyOptional({ description: 'Customer name' })
  customerName?: string;

  @ApiPropertyOptional({ description: 'Customer email' })
  customerEmail?: string;

  @ApiPropertyOptional({ description: 'Customer phone' })
  customerPhone?: string;

  @ApiPropertyOptional({ description: 'Customer status', enum: CustomerStatus })
  customerStatus?: CustomerStatus;

  @ApiPropertyOptional({ description: 'Session start time' })
  sessionStartAt?: Date;

  @ApiPropertyOptional({ description: 'Session end time' })
  sessionEndAt?: Date;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  @ApiPropertyOptional({
    type: () => [ReservationEmailHistoryResponseDto],
    description: 'Email histories',
  })
  mailHistories?: ReservationEmailHistoryResponseDto[];

  @ApiPropertyOptional({ type: () => [ReservationMemoResponseDto], description: 'Memos' })
  memos?: ReservationMemoResponseDto[];

  constructor(partial: Partial<ReservationResponseDto>) {
    Object.assign(this, partial);
  }
}

export class ReservationFilterDto {
  @ApiPropertyOptional({ description: 'Session ID filter' })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiPropertyOptional({ description: 'Customer ID filter' })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiPropertyOptional({ description: 'Course ID filter' })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiProperty({ description: 'Store ID filter' })
  @IsString()
  @IsNotEmpty()
  storeId: string;

  @ApiPropertyOptional({ description: 'Reservation status filter', enum: ReservationStatus })
  @IsOptional()
  @IsEnum(ReservationStatus)
  status?: ReservationStatus;

  @ApiPropertyOptional({ description: 'Customer status filter', enum: CustomerStatus })
  @IsOptional()
  @IsEnum(CustomerStatus)
  customerStatus?: CustomerStatus;

  @ApiPropertyOptional({ description: 'Session start time from (ISO date string)' })
  @IsOptional()
  @ValidateIf((o) => o.startTimeFrom !== '' && o.startTimeFrom != null)
  @IsDateString()
  startTimeFrom?: string;

  @ApiPropertyOptional({ description: 'Session start time to (ISO date string)' })
  @IsOptional()
  @ValidateIf((o) => o.startTimeTo !== '' && o.startTimeTo != null)
  @IsDateString()
  startTimeTo?: string;
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class GetReservationsQueryDto extends IntersectionType(
  PaginationQueryDto,
  ReservationFilterDto,
) {}
