import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '../order.types.js';

export class UpdateStatusDto {
  @ApiProperty({ enum: ORDER_STATUSES, example: 'preparing' })
  @IsIn(ORDER_STATUSES)
  status!: OrderStatus;
}
