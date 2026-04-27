import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmailDirection } from '../../../domain/reservation-email-history/reservation-email-history.entity';

export class ReservationEmailHistoryResponseDto {
  @ApiProperty({ description: 'History ID' })
  id: string;

  @ApiProperty({ description: 'Reservation ID' })
  reservationId: string;

  @ApiPropertyOptional({ description: 'Mail template ID' })
  mailTemplateId?: string;

  @ApiProperty({ enum: EmailDirection, description: 'Direction' })
  direction: EmailDirection;

  @ApiProperty({ description: 'Sent at' })
  sentAt: Date;

  @ApiProperty({ description: 'Title' })
  title: string;

  @ApiProperty({ description: 'Content' })
  content: string;

  @ApiProperty({ description: 'From email' })
  fromEmail: string;

  @ApiProperty({ description: 'To email' })
  toEmail: string;

  @ApiPropertyOptional({ description: 'Message ID' })
  messageId?: string;

  @ApiPropertyOptional({ description: 'In reply to' })
  inReplyTo?: string;

  @ApiPropertyOptional({ description: 'References' })
  references?: string;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;

  constructor(partial: Partial<ReservationEmailHistoryResponseDto>) {
    Object.assign(this, partial);
  }
}
