import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class SendReservationEmailDto {
  @ApiProperty({ description: '宛先メールアドレス' })
  @IsEmail()
  @IsNotEmpty()
  to: string;

  @ApiProperty({ description: 'メールタイトル' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'メール本文' })
  @IsString()
  @IsNotEmpty()
  body: string;

  @ApiProperty({ description: '対象予約ID' })
  @IsUUID()
  @IsNotEmpty()
  reservationId: string;

  @ApiPropertyOptional({ description: '利用したテンプレートID' })
  @IsUUID()
  @IsOptional()
  mailTemplateId?: string;
}
