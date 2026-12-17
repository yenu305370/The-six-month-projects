import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiPropertyOptional({
    example: 'pending,preparing',
    description: 'Comma-separated order statuses.',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(statuses, { each: true })
  status?: OrderStatus[];

  @ApiPropertyOptional({
    example: 'Bole,Kirkos',
    description: 'Comma-separated delivery areas.',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(areas, { each: true })
  area?: Area[];

  @ApiPropertyOptional({ example: 10, minimum: 1, maximum: 50, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;

  @ApiPropertyOptional({ example: 0, minimum: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset = 0;

  @ApiPropertyOptional({
    example: '-totalSantim',
    enum: ['id', 'name', 'totalSantim', '-id', '-name', '-totalSantim'],
    default: 'id',
  })
  @IsOptional()
  @IsIn(['id', 'name', 'totalSantim', '-id', '-name', '-totalSantim'])
  sort: 'id' | 'name' | 'totalSantim' | '-id' | '-name' | '-totalSantim' = 'id';

  @ApiPropertyOptional({
    example: 'id,name,totalSantim',
    description: 'Comma-separated order fields to return.',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(fields, { each: true })
  fields?: OrderField[];
}
