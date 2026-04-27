import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsDateString,
  ValidateIf,
} from 'class-validator';
import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class CreateHolidayDto {
  @ApiProperty({ description: 'Holiday name', example: '元日' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: 'Store ID', example: 'store-uuid' })
  @IsString()
  @IsNotEmpty()
  storeId: string;

  @ApiProperty({ description: 'Holiday date', example: '2024-01-01' })
  @IsDateString()
  @IsNotEmpty()
  date: string;
}

export class UpdateHolidayDto {
  @ApiPropertyOptional({ description: 'Holiday name', example: '元日' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({ description: 'Holiday date', example: '2024-01-01' })
  @IsOptional()
  @ValidateIf((o) => o.date !== '' && o.date != null)
  @IsDateString()
  date?: string;
}

export class HolidayResponseDto {
  @ApiProperty({ description: 'Holiday ID' })
  id: string;

  @ApiProperty({ description: 'Holiday name' })
  name: string;

  @ApiProperty({ description: 'Holiday date' })
  date: Date;

  @ApiProperty({ description: 'Store ID' })
  storeId: string;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;
}

export class HolidayFilterDto {
  @ApiPropertyOptional({ description: 'Holiday name match' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Store ID filter' })
  @IsOptional()
  @IsString()
  storeId?: string;

  @ApiPropertyOptional({ description: 'Start date filter', example: '2024-01-01' })
  @IsOptional()
  @ValidateIf((o) => o.startDate !== '' && o.startDate != null)
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date filter', example: '2024-12-31' })
  @IsOptional()
  @ValidateIf((o) => o.endDate !== '' && o.endDate != null)
  @IsDateString()
  endDate?: string;
}

export class GetHolidaysQueryDto extends IntersectionType(PaginationQueryDto, HolidayFilterDto) {}
