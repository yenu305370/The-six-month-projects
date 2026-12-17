import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

export class FindDishesQueryDto {
  @ApiPropertyOptional({
    example: '1,2',
    description: 'Comma-separated positive restaurant IDs.',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.split(',').map(Number)
      : Array.isArray(value)
        ? value.map(Number)
        : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Min(1, { each: true })
  restaurantId?: number[];
}
