import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsBoolean,
  IsDateString,
  ValidateIf,
  IsNumber,
  Min,
} from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Category name', example: 'カテゴリ' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: 'Store ID', example: 'store-uuid' })
  @IsString()
  @IsNotEmpty()
  storeId: string;

  @ApiPropertyOptional({ description: 'Rank for sorting', example: 0, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rank?: number;

  @ApiPropertyOptional({ description: 'Valid from date', example: '2024-01-01T00:00:00Z' })
  @IsOptional()
  @ValidateIf((o) => o.validStartAt !== '' && o.validStartAt != null)
  @IsDateString()
  validStartAt?: string;

  @ApiPropertyOptional({ description: 'Valid to date', example: '2024-12-31T23:59:59Z' })
  @IsOptional()
  @ValidateIf((o) => o.validEndAt !== '' && o.validEndAt != null)
  @IsDateString()
  validEndAt?: string;

  @ApiPropertyOptional({ description: 'Is active', example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ description: 'Category name', example: 'カテゴリ' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({ description: 'Rank for sorting', example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rank?: number;

  @ApiPropertyOptional({ description: 'Valid from date', example: '2024-01-01T00:00:00Z' })
  @IsOptional()
  @ValidateIf((o) => o.validStartAt !== '' && o.validStartAt != null)
  @IsDateString()
  validStartAt?: string | null;

  @ApiPropertyOptional({ description: 'Valid to date', example: '2024-12-31T23:59:59Z' })
  @IsOptional()
  @ValidateIf((o) => o.validEndAt !== '' && o.validEndAt != null)
  @IsDateString()
  validEndAt?: string | null;

  @ApiPropertyOptional({ description: 'Is active', example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CategoryResponseDto {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;

  @ApiProperty({ description: 'Store ID' })
  storeId: string;

  @ApiProperty({ description: 'Rank for sorting' })
  rank: number;

  @ApiPropertyOptional({ description: 'Valid from date' })
  validStartAt?: Date | null;

  @ApiPropertyOptional({ description: 'Valid to date' })
  validEndAt?: Date | null;

  @ApiProperty({ description: 'Is active', default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;
}

export class CategoryFilterDto {
  @ApiPropertyOptional({ description: 'Category name match' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Store ID filter' })
  @IsString()
  @IsNotEmpty()
  storeId: string;
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class GetCategoriesQueryDto extends IntersectionType(
  PaginationQueryDto,
  CategoryFilterDto,
) {}
