import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { CustomerStatus } from '../../../domain/customer/customer.entity';

export class UpdateCustomerStatusDto {
  @ApiProperty({
    description: '顧客ステータス',
    enum: CustomerStatus,
    example: CustomerStatus.ENROLLED,
    enumName: 'CustomerStatus',
  })
  @IsEnum(CustomerStatus)
  status: CustomerStatus;
}
