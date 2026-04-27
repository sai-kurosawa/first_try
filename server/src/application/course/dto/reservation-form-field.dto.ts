import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsBoolean, IsOptional, MinLength } from 'class-validator';

export enum ReservationFormFieldType {
  TEXT = 'text',
  EMAIL = 'email',
  TEL = 'tel',
  NUMBER = 'number',
  TEXTAREA = 'textarea',
  SELECT = 'select',
  CHECKBOX = 'checkbox',
  RADIO = 'radio',
}

export class ReservationFormFieldDto {
  @ApiProperty({ description: 'フィールドのラベル' })
  @IsString()
  @MinLength(1, { message: 'ラベルは必須です' })
  label: string;

  @ApiProperty({ enum: ReservationFormFieldType, description: 'フィールドのタイプ' })
  @IsEnum(ReservationFormFieldType)
  type: ReservationFormFieldType;

  @ApiPropertyOptional({ description: '必須かどうか', default: false })
  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @ApiPropertyOptional({
    description: 'オプション（カンマ区切り）',
    example: '初心者,中級者,上級者',
  })
  @IsOptional()
  @IsString()
  options?: string;
}
