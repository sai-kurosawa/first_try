import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateReservationMemoDto {
  @ApiProperty({ description: '予約ID' })
  @IsUUID()
  @IsNotEmpty()
  reservationId: string;

  @ApiProperty({ description: 'メモ内容' })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class UpdateReservationMemoDto {
  @ApiProperty({ description: 'メモ内容' })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class ReservationMemoResponseDto {
  @ApiProperty({ description: 'メモID' })
  id: string;

  @ApiProperty({ description: '予約ID' })
  reservationId: string;

  @ApiProperty({ description: '作成者ID（従業員ID）' })
  createdBy: string;

  @ApiProperty({ description: 'メモ内容' })
  content: string;

  @ApiProperty({ description: '作成日時' })
  createdAt: Date;

  @ApiProperty({ description: '更新日時' })
  updatedAt: Date;

  constructor(props: ReservationMemoResponseDto) {
    this.id = props.id;
    this.reservationId = props.reservationId;
    this.createdBy = props.createdBy;
    this.content = props.content;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
