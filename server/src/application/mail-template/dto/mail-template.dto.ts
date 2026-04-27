import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsNotEmpty, IsEmail } from 'class-validator';

export class CreateMailTemplateDto {
  @ApiProperty({ description: 'Template name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Title template' })
  @IsString()
  titleTemplate: string;

  @ApiProperty({ description: 'Body template' })
  @IsString()
  bodyTemplate: string;

  @ApiProperty({ description: 'Store ID' })
  @IsString()
  storeId: string;

  @ApiPropertyOptional({ description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateMailTemplateDto {
  @ApiPropertyOptional({ description: 'Template name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Title template' })
  @IsOptional()
  @IsString()
  titleTemplate?: string;

  @ApiPropertyOptional({ description: 'Body template' })
  @IsOptional()
  @IsString()
  bodyTemplate?: string;

  @ApiPropertyOptional({ description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class MailTemplateResponseDto {
  @ApiProperty({ description: 'Mail template ID' })
  id: string;

  @ApiProperty({ description: 'Template name' })
  name: string;

  @ApiProperty({ description: 'Title template' })
  titleTemplate: string;

  @ApiProperty({ description: 'Body template' })
  bodyTemplate: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Store ID' })
  storeId: string;

  @ApiProperty({ description: 'Is active' })
  isActive: boolean;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  constructor(partial: Partial<MailTemplateResponseDto>) {
    Object.assign(this, partial);
  }
}

export class SendTestMailDto {
  @ApiProperty({ description: 'Title template' })
  @IsString()
  @IsNotEmpty()
  titleTemplate: string;

  @ApiProperty({ description: 'Body template' })
  @IsString()
  @IsNotEmpty()
  bodyTemplate: string;

  @ApiProperty({ description: 'Recipient email address' })
  @IsEmail()
  recipientEmail: string;

  @ApiProperty({ description: 'Store ID' })
  @IsString()
  @IsNotEmpty()
  storeId: string;
}

export class MailTemplateFilterDto {
  @ApiPropertyOptional({ description: 'Template name match' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Template type filter' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ description: 'Store ID filter' })
  @IsString()
  @IsNotEmpty()
  storeId: string;
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class GetMailTemplatesQueryDto extends IntersectionType(
  PaginationQueryDto,
  MailTemplateFilterDto,
) {}
