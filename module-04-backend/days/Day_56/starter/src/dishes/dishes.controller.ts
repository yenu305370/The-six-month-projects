import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { DishNotFoundError, RestaurantNotFoundError } from './dish.errors.js';
import { DishService } from './dish.service.js';
import { CreateDishDto } from './dto/create-dish.dto.js';
import { toPage } from '../../page.js';

@Controller('dishes')
export class DishesController {
  constructor(private readonly dishService: DishService) {}

  @Get()
  all(
    @Query('restaurantId', new ParseIntPipe({ optional: true }))
    restaurantId?: number,
  ) {
    return toPage(this.dishService.all(restaurantId));
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    try {
      return this.dishService.find(id);
    } catch (error) {
      if (error instanceof DishNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }

  @Post()
  create(@Body() dto: CreateDishDto) {
    try {
      return this.dishService.create(dto);
    } catch (error) {
      if (error instanceof RestaurantNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }
}
