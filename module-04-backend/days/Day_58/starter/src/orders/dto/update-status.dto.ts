import { IsIn } from 'class-validator';
import type { OrderStatus } from '../order.types.js';

const statuses: OrderStatus[] = [
  'pending',
  'preparing',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export class UpdateStatusDto {
  @IsIn(statuses)
  status!: OrderStatus;
}
