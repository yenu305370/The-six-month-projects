import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { IsTeleBirrNumber } from '../../common/validators/index.js';
import type { Area } from '../index.js';

const DELIVERY_AREAS: readonly Area[] = ['Bole', 'Kirkos', 'Yeka', 'Arada'];

const PAYMENT_METHODS = ['cash', 'telebirr'] as const;

export class OrderLineDto {
  @ApiProperty({ example: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt({ message: 'Choose a valid dish for this order line.' })
  @Min(1, { message: 'Choose a dish with an ID greater than zero.' })
  dishId!: number;

  @ApiProperty({ example: 2, minimum: 1 })
  @Type(() => Number)
  @IsInt({ message: 'Enter a whole-number quantity for this dish.' })
  @Min(1, { message: 'Order at least one of each dish.' })
  quantity!: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'Mimi' })
  @IsString()
  @IsNotEmpty()
  customer!: string;

  @ApiProperty({ enum: DELIVERY_AREAS, example: 'Bole' })
  @IsIn(DELIVERY_AREAS)
  area!: Area;

  @ApiProperty({ example: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  restaurantId!: number;

  @ApiProperty({
    type: [OrderLineDto],
    example: [{ dishId: 1, quantity: 2 }],
    minItems: 1,
  })
  @IsArray()
  @ArrayNotEmpty({ message: 'Add at least one dish to your order.' })
  @ValidateNested({ each: true })
  @Type(() => OrderLineDto)
  lines!: OrderLineDto[];

  @ApiProperty({ enum: PAYMENT_METHODS, example: 'cash' })
  @IsIn(PAYMENT_METHODS)
  paymentMethod!: (typeof PAYMENT_METHODS)[number];

  @ApiPropertyOptional({ example: '+251911234567' })
  @IsTeleBirrNumber()
  teleBirrPhone?: string;
}
