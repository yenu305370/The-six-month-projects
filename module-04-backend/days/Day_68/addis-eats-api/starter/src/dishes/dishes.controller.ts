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
import {
  ApiCreatedResponse,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ApiCommonErrorResponses } from '../common/swagger/api-common-errors.decorator.js';
import { DishService } from './dish.service.js';
import { CreateDishDto } from './dto/create-dish.dto.js';
import { FindDishesQueryDto } from './dto/find-dishes-query.dto.js';
import { toPage } from '../../page.js';
import type { NewDish } from './dish.types.js';

@Controller('dishes')
@ApiTags('Dishes')
@ApiBearerAuth('bearer')
@ApiCommonErrorResponses()
export class DishesController {
  constructor(private readonly dishService: DishService) {}

  @Get()
  @ApiOperation({ summary: 'List dishes, optionally filtered by restaurant.' })
  @ApiResponse({
    status: 400,
    description: 'The restaurant filter is invalid.',
  })
  all(@Query() query: FindDishesQueryDto) {
    return toPage(this.dishService.all(query.restaurantId));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a dish by its ID.' })
  @ApiResponse({
    status: 400,
    description: 'The dish ID is not a valid integer.',
  })
  @ApiResponse({ status: 404, description: 'No dish exists with this ID.' })
  find(@Param('id', ParseIntPipe) id: number) {
    return this.dishService.find(id);
  }

  @Post()
  @ApiOperation({ summary: 'Add a dish to a restaurant menu.' })
  @ApiCreatedResponse({ description: 'The dish was created.' })
  @ApiResponse({ status: 400, description: 'The dish fields are invalid.' })
  create(
    @Body() dto: CreateDishDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const newDish: NewDish = {
      name: dto.name,
      priceSantim: dto.priceSantim,
      restaurantId: dto.restaurantId,
    };
    const dish = this.dishService.create(newDish);
    response.location(`/api/v1/dishes/${dish.id}`);
    return dish;
  }
}
