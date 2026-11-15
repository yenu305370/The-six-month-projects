import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import type { Area, OrderStatus } from '../order.types.js';

const areas: Area[] = ['Bole', 'Kirkos', 'Yeka', 'Arada'];
const statuses: OrderStatus[] = [
  'pending',
  'preparing',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export class FindOrdersQueryDto {
  @IsOptional()
  @IsIn(statuses)
  status?: OrderStatus;

  @IsOptional()
  @IsIn(areas)
  area?: Area;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset = 0;

  @IsOptional()
  @IsIn(['id', 'name', 'totalSantim'])
  sort: 'id' | 'name' | 'totalSantim' = 'id';
}
