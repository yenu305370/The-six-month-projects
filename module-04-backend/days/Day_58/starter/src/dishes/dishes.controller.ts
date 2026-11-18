import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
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
    return this.dishService.find(id);
  }

  @Post()
  create(
    @Body() dto: CreateDishDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const dish = this.dishService.create(dto);
    response.location(`/api/v1/dishes/${dish.id}`);
    return dish;
  }
}
