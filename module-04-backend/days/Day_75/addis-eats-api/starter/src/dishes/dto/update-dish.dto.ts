import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { IsSantimAmount } from '../../common/validators/index.js';

export class UpdateDishDto {
  @ApiPropertyOptional({ example: 'Spiced Shiro', minLength: 1 })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    example: 27500,
    description: 'Dish price in Santim (27500 = ETB 275.00).',
  })
  @IsOptional()
  @Type(() => Number)
  @IsSantimAmount()
  priceSantim?: number;

  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  restaurantId?: number;
}
