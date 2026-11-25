import { Transform, Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import type { Area, Order, OrderStatus } from '../order.types.js';

const areas: Area[] = ['Bole', 'Kirkos', 'Yeka', 'Arada'];
const statuses: OrderStatus[] = [
  'pending',
  'preparing',
  'out-for-delivery',
  'delivered',
  'cancelled',
];
const fields: (keyof Order)[] = [
  'id',
  'name',
  'phone',
  'dish',
  'area',
  'totalSantim',
  'status',
  'restaurantId',
  'lines',
  'paymentMethod',
];

export type OrderField = keyof Order;

export class FindOrdersQueryDto {
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(statuses, { each: true })
  status?: OrderStatus[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(areas, { each: true })
  area?: Area[];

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
  @IsIn([
    'id',
    'name',
    'totalSantim',
    '-id',
    '-name',
    '-totalSantim',
  ])
  sort:
    | 'id'
    | 'name'
    | 'totalSantim'
    | '-id'
    | '-name'
    | '-totalSantim' = 'id';

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(fields, { each: true })
  fields?: OrderField[];
}
