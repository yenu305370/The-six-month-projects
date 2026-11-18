import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { DishNotFoundError, RestaurantNotFoundError } from './dish.errors.js';
import { DishService } from './dish.service.js';
import { CreateDishDto } from './dto/create-dish.dto.js';
import { FindDishesQueryDto } from './dto/find-dishes-query.dto.js';
import { toPage } from '../../page.js';

@Controller('dishes')
export class DishesController {
  constructor(private readonly dishService: DishService) {}

  @Get()
  all(@Query() query: FindDishesQueryDto) {
    return toPage(this.dishService.all(query.restaurantId));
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
  create(
    @Body() dto: CreateDishDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    try {
      const dish = this.dishService.create(dto);
      response.location(`/api/v1/dishes/${dish.id}`);
      return dish;
    } catch (error) {
      if (error instanceof RestaurantNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }
}
