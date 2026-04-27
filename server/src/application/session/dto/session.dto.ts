import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsBoolean,
  IsDateString,
  IsUUID,
  ValidateIf,
  IsString,
  IsNotEmpty,
} from 'class-validator';

export class CreateSessionDto {
  @ApiProperty({ description: 'Schedule ID' })
  @IsUUID()
  scheduleId: string;

  @ApiProperty({ description: 'Start time' })
  @IsDateString()
  startAt: Date;

  @ApiProperty({ description: 'End time' })
  @IsDateString()
  endAt: Date;

  @ApiPropertyOptional({ description: 'Is cancelled', default: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateSessionDto {
  @ApiPropertyOptional({ description: 'Start time' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.startAt;
    return value !== '' && value != null && value !== undefined;
  })
  @IsDateString()
  startAt?: Date;

  @ApiPropertyOptional({ description: 'End time' })
  @IsOptional()
  @ValidateIf((o) => {
    const value = o.endAt;
    return value !== '' && value != null && value !== undefined;
  })
  @IsDateString()
  endAt?: Date;

  @ApiPropertyOptional({ description: 'Is cancelled' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class SessionResponseDto {
  @ApiProperty({ description: 'Session ID' })
  id: string;

  @ApiProperty({ description: 'Schedule ID' })
  scheduleId: string;

  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiPropertyOptional({ description: 'Course name' })
  courseName?: string;

  @ApiProperty({ description: 'Store ID' })
  storeId: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Start time' })
  startAt: Date;

  @ApiProperty({ description: 'End time' })
  endAt: Date;

  @ApiProperty({ description: 'Is cancelled' })
  isActive: boolean;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  constructor(partial: Partial<SessionResponseDto>) {
    Object.assign(this, partial);
  }
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class SessionFilterDto {
  @ApiPropertyOptional({ description: 'Schedule ID filter' })
  @IsOptional()
  @IsString()
  scheduleId?: string;

  @ApiPropertyOptional({ description: 'Course ID filter' })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiProperty({ description: 'Store ID filter' })
  @IsString()
  @IsNotEmpty()
  storeId: string;

  @ApiPropertyOptional({ description: 'Session status filter' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Start time from (ISO date string)' })
  @IsOptional()
  @ValidateIf((o) => o.startTimeFrom !== '' && o.startTimeFrom != null)
  @IsDateString()
  startTimeFrom?: string;

  @ApiPropertyOptional({ description: 'Start time to (ISO date string)' })
  @IsOptional()
  @ValidateIf((o) => o.startTimeTo !== '' && o.startTimeTo != null)
  @IsDateString()
  startTimeTo?: string;
}

export class GetSessionsQueryDto extends IntersectionType(PaginationQueryDto, SessionFilterDto) {}
