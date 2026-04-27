import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  MinLength,
  IsArray,
  IsUUID,
  IsBoolean,
} from 'class-validator';

export class CreateEmployeeDto {
  @ApiProperty({ description: 'Employee name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Employee email' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Employee password' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({ description: 'Store IDs the employee belongs to', type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  storeIds?: string[];

  @ApiPropertyOptional({
    description: 'Whether the employee is the organization owner',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isOwner?: boolean;
}

export class UpdateEmployeeDto {
  @ApiPropertyOptional({ description: 'Employee name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Employee email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Employee password' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  @ApiPropertyOptional({ description: 'Store IDs the employee belongs to', type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  storeIds?: string[];

  @ApiPropertyOptional({ description: 'Whether the employee is the organization owner' })
  @IsOptional()
  @IsBoolean()
  isOwner?: boolean;
}

export class EmployeeResponseDto {
  @ApiProperty({ description: 'Employee ID' })
  id: string;

  @ApiProperty({ description: 'Employee name' })
  name: string;

  @ApiProperty({ description: 'Employee email' })
  email: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Store IDs the employee belongs to', type: [String] })
  storeIds: string[];

  @ApiProperty({ description: 'Whether the employee is the organization owner' })
  isOwner: boolean;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  constructor(partial: Partial<EmployeeResponseDto>) {
    Object.assign(this, partial);
  }
}

export class EmployeeFilterDto {
  @ApiPropertyOptional({ description: 'Employee name match' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Employee email match' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class GetEmployeesQueryDto extends IntersectionType(PaginationQueryDto, EmployeeFilterDto) {}
