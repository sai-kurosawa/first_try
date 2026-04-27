import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ReservationStatus } from '../../../domain/reservation/reservation.entity';

export class UpdateReservationStatusDto {
  @ApiProperty({
    description: '予約ステータス',
    enum: ReservationStatus,
    example: ReservationStatus.CANCELLED,
    enumName: 'ReservationStatus',
  })
  @IsEnum(ReservationStatus)
  status: ReservationStatus;
}
