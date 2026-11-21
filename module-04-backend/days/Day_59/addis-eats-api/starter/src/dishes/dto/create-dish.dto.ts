import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { IsSantimAmount } from '../../common/validators/index.js';

export class CreateDishDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Type(() => Number)
  @IsSantimAmount()
  priceSantim!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  restaurantId!: number;
}
