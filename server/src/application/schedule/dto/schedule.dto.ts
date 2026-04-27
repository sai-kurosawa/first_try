import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsDateString,
  Matches,
  IsInt,
  Min,
  IsUUID,
  ValidateIf,
  IsNotEmpty,
} from 'class-validator';

export class CreateScheduleDto {
  @ApiProperty({ description: 'Course ID' })
  @IsUUID()
  courseId: string;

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
  recurrenceStartAt?: Date;

  @ApiPropertyOptional({ description: 'Recurrence end date' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.recurrenceEndAt;
    return value !== '' && value != null && value !== undefined;
  })
  @IsDateString()
  recurrenceEndAt?: Date;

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

export class UpdateScheduleDto {
  @ApiPropertyOptional({ description: 'Course ID' })
  @IsOptional()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({ description: 'Start time (HH:mm format, 24:00 allowed)' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.startTime;
    return value !== '' && value != null && value !== undefined;
  })
  @IsString()
  @Matches(/^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/, {
    message: 'Start time must be in HH:mm format (e.g., 09:00)',
  })
  startTime?: string;

  @ApiPropertyOptional({ description: 'End time (HH:mm format, 24:00 allowed)' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.endTime;
    return value !== '' && value != null && value !== undefined;
  })
  @IsString()
  @Matches(/^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/, {
    message: 'End time must be in HH:mm format (e.g., 10:00)',
  })
  endTime?: string;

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
  recurrenceStartAt?: Date;

  @ApiPropertyOptional({ description: 'Recurrence end date' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.recurrenceEndAt;
    return value !== '' && value != null && value !== undefined;
  })
  @IsDateString()
  recurrenceEndAt?: Date;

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

export class ScheduleResponseDto {
  @ApiProperty({ description: 'Schedule ID' })
  id: string;

  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Store ID' })
  storeId: string;

  @ApiProperty({ description: 'Course name' })
  courseName: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Start time (HH:mm format)' })
  startTime: string;

  @ApiProperty({ description: 'End time (HH:mm format)' })
  endTime: string;

  @ApiPropertyOptional({ description: 'Recurrence pattern' })
  recurrencePattern?: string;

  @ApiPropertyOptional({ description: 'Recurrence start date' })
  recurrenceStartAt?: Date;

  @ApiPropertyOptional({ description: 'Recurrence end date' })
  recurrenceEndAt?: Date;

  @ApiPropertyOptional({ description: 'Recurrence count' })
  recurrenceCount?: number;

  @ApiPropertyOptional({ description: 'Exception dates' })
  exceptionDates?: string;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  constructor(partial: Partial<ScheduleResponseDto>) {
    Object.assign(this, partial);
  }
}

export class ScheduleFilterDto {
  @ApiPropertyOptional({ description: 'Course ID filter' })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiProperty({ description: 'Store ID filter' })
  @IsString()
  @IsNotEmpty()
  storeId: string;

  @ApiPropertyOptional({ description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class GetSchedulesQueryDto extends IntersectionType(PaginationQueryDto, ScheduleFilterDto) {}
