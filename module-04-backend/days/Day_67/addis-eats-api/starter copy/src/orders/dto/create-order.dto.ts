import { Type } from 'class-transformer';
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
import type { Area } from "../index.js";

const DELIVERY_AREAS: readonly Area[] = [
  "Bole",
  "Kirkos",
  "Yeka",
  "Arada",
];

const PAYMENT_METHODS = ['cash', 'telebirr'] as const;

export class OrderLineDto {
  @Type(() => Number)
  @IsInt({ message: 'Choose a valid dish for this order line.' })
  @Min(1, { message: 'Choose a dish with an ID greater than zero.' })
  dishId!: number;

  @Type(() => Number)
  @IsInt({ message: 'Enter a whole-number quantity for this dish.' })
  @Min(1, { message: 'Order at least one of each dish.' })
  quantity!: number;
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customer!: string;

  @IsIn(DELIVERY_AREAS)
  area!: Area;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  restaurantId!: number;

  @IsArray()
  @ArrayNotEmpty({ message: 'Add at least one dish to your order.' })
  @ValidateNested({ each: true })
  @Type(() => OrderLineDto)
  lines!: OrderLineDto[];

  @IsIn(PAYMENT_METHODS)
  paymentMethod!: (typeof PAYMENT_METHODS)[number];

  @IsTeleBirrNumber()
  teleBirrPhone?: string;
}
