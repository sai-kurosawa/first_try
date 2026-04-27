import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsObject,
  ValidateNested,
  IsBoolean,
  IsArray,
  IsEmail,
  ArrayMaxSize,
  IsInt,
  IsIn,
  Matches,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class StoreHoursDto {
  @ApiPropertyOptional({ description: 'Monday hours' })
  @IsOptional()
  @IsString()
  monday?: string;

  @ApiPropertyOptional({ description: 'Tuesday hours' })
  @IsOptional()
  @IsString()
  tuesday?: string;

  @ApiPropertyOptional({ description: 'Wednesday hours' })
  @IsOptional()
  @IsString()
  wednesday?: string;

  @ApiPropertyOptional({ description: 'Thursday hours' })
  @IsOptional()
  @IsString()
  thursday?: string;

  @ApiPropertyOptional({ description: 'Friday hours' })
  @IsOptional()
  @IsString()
  friday?: string;

  @ApiPropertyOptional({ description: 'Saturday hours' })
  @IsOptional()
  @IsString()
  saturday?: string;

  @ApiPropertyOptional({ description: 'Sunday hours' })
  @IsOptional()
  @IsString()
  sunday?: string;

  @ApiPropertyOptional({ description: 'Holiday hours' })
  @IsOptional()
  @IsString()
  holiday?: string;
}

export class CreateStoreDto {
  @ApiProperty({ description: 'Store code' })
  @IsString()
  @Matches(/^[a-zA-Z0-9][a-zA-Z0-9-]*$/, {
    message: '店舗コードは英数字・ハイフンのみ使用可能です（先頭にハイフンは使用できません）',
  })
  code: string;

  @ApiProperty({ description: 'Store name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Email addresses (array or comma-separated string, max 10)',
    type: [String],
    example: ['store@example.com', 'contact@example.com'],
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value
        .split(',')
        .map((e) => e.trim())
        .filter((e) => e.length > 0);
    }
    return value;
  })
  @IsArray({ message: 'メールアドレスは配列形式である必要があります' })
  @IsEmail({}, { each: true, message: '有効なメールアドレスを入力してください' })
  @ArrayMaxSize(10, { message: 'メールアドレスは最大10件まで登録できます' })
  email?: string[];

  @ApiPropertyOptional({ description: 'Postal code' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Prefecture' })
  @IsOptional()
  @IsString()
  prefecture?: string;

  @ApiPropertyOptional({ description: 'Address' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Logo URL' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiPropertyOptional({ description: 'Site name' })
  @IsOptional()
  @IsString()
  siteName?: string;

  @ApiPropertyOptional({ description: 'Description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Banner URL' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Course list image URL' })
  @IsOptional()
  @IsString()
  courseListImageUrl?: string;

  @ApiPropertyOptional({ description: 'Course list description' })
  @IsOptional()
  @IsString()
  courseListDescription?: string;

  @ApiPropertyOptional({ description: 'Main color (hex format, e.g., #FF5733)' })
  @IsOptional()
  @IsString()
  mainColor?: string;

  @ApiPropertyOptional({ description: 'Return URL (URL to redirect back to LP/HP)' })
  @IsOptional()
  @IsString()
  returnUrl?: string;

  @ApiPropertyOptional({ description: 'Contact / inquiry URL (shown in public footer)' })
  @IsOptional()
  @IsString()
  contactUrl?: string;

  @ApiPropertyOptional({ description: 'GA4 Measurement ID (e.g., G-XXXXXXXXXX)' })
  @IsOptional()
  @IsString()
  ga4MeasurementId?: string;

  @ApiPropertyOptional({ description: 'GTM Container ID (e.g., GTM-XXXXXXX)' })
  @IsOptional()
  @IsString()
  gtmContainerId?: string;

  @ApiPropertyOptional({ description: 'Meta (Facebook) Pixel ID' })
  @IsOptional()
  @IsString()
  metaPixelId?: string;

  @ApiPropertyOptional({ description: 'Custom script (embedded on all public pages)' })
  @IsOptional()
  @IsString()
  customScript?: string;

  @ApiPropertyOptional({
    description: 'Conversion script (embedded on booking complete page only)',
  })
  @IsOptional()
  @IsString()
  conversionScript?: string;

  @ApiPropertyOptional({ description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Store hours' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => StoreHoursDto)
  hours?: StoreHoursDto;

  @ApiPropertyOptional({ description: 'Start time (HH:mm format)' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'End time (HH:mm format)' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Calendar slot minutes (15, 30, or 60)',
    default: 15,
  })
  @IsOptional()
  @IsInt()
  @IsIn([15, 30, 60])
  calendarSlotMinutes?: number;
}

/**
 * オーナー以外のユーザーが店舗情報を編集する際のDTO。
 * 店舗コード(code)と有効無効(isActive)は含めない。
 */
export class UpdateStoreInfoDto {
  @ApiPropertyOptional({ description: 'Store name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Email addresses (array or comma-separated string, max 10)',
    type: [String],
    example: ['store@example.com', 'contact@example.com'],
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value
        .split(',')
        .map((e) => e.trim())
        .filter((e) => e.length > 0);
    }
    return value;
  })
  @IsArray({ message: 'メールアドレスは配列形式である必要があります' })
  @IsEmail({}, { each: true, message: '有効なメールアドレスを入力してください' })
  @ArrayMaxSize(10, { message: 'メールアドレスは最大10件まで登録できます' })
  email?: string[];

  @ApiPropertyOptional({ description: 'Postal code' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Prefecture' })
  @IsOptional()
  @IsString()
  prefecture?: string;

  @ApiPropertyOptional({ description: 'Address' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Logo URL' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiPropertyOptional({ description: 'Site name' })
  @IsOptional()
  @IsString()
  siteName?: string;

  @ApiPropertyOptional({ description: 'Description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Banner URL' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Course list image URL' })
  @IsOptional()
  @IsString()
  courseListImageUrl?: string;

  @ApiPropertyOptional({ description: 'Course list description' })
  @IsOptional()
  @IsString()
  courseListDescription?: string;

  @ApiPropertyOptional({ description: 'Main color (hex format, e.g., #FF5733)' })
  @IsOptional()
  @IsString()
  mainColor?: string;

  @ApiPropertyOptional({ description: 'Return URL (URL to redirect back to LP/HP)' })
  @IsOptional()
  @IsString()
  returnUrl?: string;

  @ApiPropertyOptional({ description: 'Contact / inquiry URL (shown in public footer)' })
  @IsOptional()
  @IsString()
  contactUrl?: string;

  @ApiPropertyOptional({ description: 'GA4 Measurement ID (e.g., G-XXXXXXXXXX)' })
  @IsOptional()
  @IsString()
  ga4MeasurementId?: string;

  @ApiPropertyOptional({ description: 'GTM Container ID (e.g., GTM-XXXXXXX)' })
  @IsOptional()
  @IsString()
  gtmContainerId?: string;

  @ApiPropertyOptional({ description: 'Meta (Facebook) Pixel ID' })
  @IsOptional()
  @IsString()
  metaPixelId?: string;

  @ApiPropertyOptional({ description: 'Custom script (embedded on all public pages)' })
  @IsOptional()
  @IsString()
  customScript?: string;

  @ApiPropertyOptional({
    description: 'Conversion script (embedded on booking complete page only)',
  })
  @IsOptional()
  @IsString()
  conversionScript?: string;

  @ApiPropertyOptional({ description: 'Store hours' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => StoreHoursDto)
  hours?: StoreHoursDto;

  @ApiPropertyOptional({ description: 'Start time (HH:mm format)' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'End time (HH:mm format)' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Calendar slot minutes (15, 30, or 60)',
    default: 15,
  })
  @IsOptional()
  @IsInt()
  @IsIn([15, 30, 60])
  calendarSlotMinutes?: number;
}

export class UpdateStoreDto {
  @ApiPropertyOptional({ description: 'Store code' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9][a-zA-Z0-9-]*$/, {
    message: '店舗コードは英数字・ハイフンのみ使用可能です（先頭にハイフンは使用できません）',
  })
  code?: string;

  @ApiPropertyOptional({ description: 'Store name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Email addresses (array or comma-separated string, max 10)',
    type: [String],
    example: ['store@example.com', 'contact@example.com'],
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value
        .split(',')
        .map((e) => e.trim())
        .filter((e) => e.length > 0);
    }
    return value;
  })
  @IsArray({ message: 'メールアドレスは配列形式である必要があります' })
  @IsEmail({}, { each: true, message: '有効なメールアドレスを入力してください' })
  @ArrayMaxSize(10, { message: 'メールアドレスは最大10件まで登録できます' })
  email?: string[];

  @ApiPropertyOptional({ description: 'Postal code' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Prefecture' })
  @IsOptional()
  @IsString()
  prefecture?: string;

  @ApiPropertyOptional({ description: 'Address' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Logo URL' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiPropertyOptional({ description: 'Site name' })
  @IsOptional()
  @IsString()
  siteName?: string;

  @ApiPropertyOptional({ description: 'Description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Banner URL' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Course list image URL' })
  @IsOptional()
  @IsString()
  courseListImageUrl?: string;

  @ApiPropertyOptional({ description: 'Course list description' })
  @IsOptional()
  @IsString()
  courseListDescription?: string;

  @ApiPropertyOptional({ description: 'Main color (hex format, e.g., #FF5733)' })
  @IsOptional()
  @IsString()
  mainColor?: string;

  @ApiPropertyOptional({ description: 'Return URL (URL to redirect back to LP/HP)' })
  @IsOptional()
  @IsString()
  returnUrl?: string;

  @ApiPropertyOptional({ description: 'Contact / inquiry URL (shown in public footer)' })
  @IsOptional()
  @IsString()
  contactUrl?: string;

  @ApiPropertyOptional({ description: 'GA4 Measurement ID (e.g., G-XXXXXXXXXX)' })
  @IsOptional()
  @IsString()
  ga4MeasurementId?: string;

  @ApiPropertyOptional({ description: 'GTM Container ID (e.g., GTM-XXXXXXX)' })
  @IsOptional()
  @IsString()
  gtmContainerId?: string;

  @ApiPropertyOptional({ description: 'Meta (Facebook) Pixel ID' })
  @IsOptional()
  @IsString()
  metaPixelId?: string;

  @ApiPropertyOptional({ description: 'Custom script (embedded on all public pages)' })
  @IsOptional()
  @IsString()
  customScript?: string;

  @ApiPropertyOptional({
    description: 'Conversion script (embedded on booking complete page only)',
  })
  @IsOptional()
  @IsString()
  conversionScript?: string;

  @ApiPropertyOptional({ description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Store hours' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => StoreHoursDto)
  hours?: StoreHoursDto;

  @ApiPropertyOptional({ description: 'Start time (HH:mm format)' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'End time (HH:mm format)' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Calendar slot minutes (15, 30, or 60)',
    default: 15,
  })
  @IsOptional()
  @IsInt()
  @IsIn([15, 30, 60])
  calendarSlotMinutes?: number;
}

export class StoreResponseDto {
  @ApiProperty({ description: 'Store ID' })
  id: string;

  @ApiProperty({ description: 'Store code' })
  code: string;

  @ApiProperty({ description: 'Store name' })
  name: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiPropertyOptional({
    description: 'Email addresses',
    type: [String],
    example: ['store@example.com', 'contact@example.com'],
  })
  email?: string[];

  @ApiPropertyOptional({ description: 'Postal code', type: 'string', nullable: true })
  postalCode?: string | null;

  @ApiPropertyOptional({ description: 'Prefecture', type: 'string', nullable: true })
  prefecture?: string | null;

  @ApiPropertyOptional({ description: 'Address', type: 'string', nullable: true })
  address?: string | null;

  @ApiPropertyOptional({ description: 'Phone number', type: 'string', nullable: true })
  phone?: string | null;

  @ApiPropertyOptional({ description: 'Logo URL', type: 'string', nullable: true })
  logo?: string | null;

  @ApiPropertyOptional({ description: 'Site name', type: 'string', nullable: true })
  siteName?: string | null;

  @ApiPropertyOptional({ description: 'Description', type: 'string', nullable: true })
  description?: string | null;

  @ApiPropertyOptional({ description: 'Banner URL', type: 'string', nullable: true })
  imageUrl?: string | null;

  @ApiPropertyOptional({ description: 'Course list image URL', type: 'string', nullable: true })
  courseListImageUrl?: string | null;

  @ApiPropertyOptional({ description: 'Course list description', type: 'string', nullable: true })
  courseListDescription?: string | null;

  @ApiPropertyOptional({ description: 'Main color (hex format)', type: 'string', nullable: true })
  mainColor?: string | null;

  @ApiPropertyOptional({
    description: 'Return URL (URL to redirect back to LP/HP)',
    type: 'string',
    nullable: true,
  })
  returnUrl?: string | null;

  @ApiPropertyOptional({
    description: 'Contact / inquiry URL (shown in public footer)',
    type: 'string',
    nullable: true,
  })
  contactUrl?: string | null;

  @ApiPropertyOptional({
    description: 'GA4 Measurement ID (e.g., G-XXXXXXXXXX)',
    type: 'string',
    nullable: true,
  })
  ga4MeasurementId?: string | null;

  @ApiPropertyOptional({
    description: 'GTM Container ID (e.g., GTM-XXXXXXX)',
    type: 'string',
    nullable: true,
  })
  gtmContainerId?: string | null;

  @ApiPropertyOptional({
    description: 'Meta (Facebook) Pixel ID',
    type: 'string',
    nullable: true,
  })
  metaPixelId?: string | null;

  @ApiPropertyOptional({
    description: 'Custom script (embedded on all public pages)',
    type: 'string',
    nullable: true,
  })
  customScript?: string | null;

  @ApiPropertyOptional({
    description: 'Conversion script (embedded on booking complete page only)',
    type: 'string',
    nullable: true,
  })
  conversionScript?: string | null;

  @ApiProperty({ description: 'Is active' })
  isActive: boolean;

  @ApiPropertyOptional({ description: 'Store hours', type: StoreHoursDto, nullable: true })
  hours?: StoreHoursDto | null;

  @ApiPropertyOptional({ description: 'Start time (HH:mm format)', type: 'string', nullable: true })
  startTime?: string | null;

  @ApiPropertyOptional({ description: 'End time (HH:mm format)', type: 'string', nullable: true })
  endTime?: string | null;

  @ApiPropertyOptional({
    description: 'Calendar slot minutes (15, 30, or 60)',
    type: 'number',
    nullable: true,
    default: 15,
  })
  calendarSlotMinutes?: number | null;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  constructor(partial: Partial<StoreResponseDto>) {
    Object.assign(this, partial);
  }
}

export class StoreFilterDto {
  @ApiPropertyOptional({ description: 'Store name match' })
  @IsOptional()
  @IsString()
  name?: string;
}

import { IntersectionType } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class GetStoresQueryDto extends IntersectionType(PaginationQueryDto, StoreFilterDto) {}
