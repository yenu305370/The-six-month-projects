import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { IsSantimAmount } from '../../common/validators/index.js';

export class CreateDishDto {
  @ApiProperty({ example: 'Shiro', minLength: 1 })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 25000,
    description: 'Dish price in Santim (25000 = ETB 250.00).',
  })
  @Type(() => Number)
  @IsSantimAmount()
  priceSantim!: number;

  @ApiProperty({ example: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  restaurantId!: number;
}
