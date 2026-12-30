import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Patch,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiBearerAuth,
  ApiParam,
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
import { UpdateDishDto } from './dto/update-dish.dto.js';
import { Roles } from '../common/roles.decorator.js';
import { CheckDishPolicy } from './check-dish-policy.decorator.js';
import type { Page } from '../../page.js';
import type { Dish } from './dish.types.js';

@Controller('dishes')
@ApiTags('Dishes')
@ApiBearerAuth('bearer')
@ApiCommonErrorResponses()
@ApiResponse({
  status: 401,
  description: 'A valid bearer access token is required.',
})
@ApiResponse({
  status: 429,
  description: 'The request rate limit was exceeded.',
})
export class DishesController {
  constructor(private readonly dishService: DishService) {}

  @Get()
  @ApiOperation({ summary: 'List dishes, optionally filtered by restaurant.' })
  @ApiResponse({
    status: 400,
    description: 'The restaurant filter is invalid.',
  })
  all(@Query() query: FindDishesQueryDto): Page<Dish> {
    return toPage(this.dishService.all(query.restaurantId));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a dish by its ID.' })
  @ApiParam({ name: 'id', example: 1, description: 'Positive dish ID.' })
  @ApiResponse({
    status: 400,
    description: 'The dish ID is not a valid integer.',
  })
  @ApiResponse({ status: 404, description: 'No dish exists with this ID.' })
  find(@Param('id', ParseIntPipe) id: number): Dish {
    return this.dishService.find(id);
  }

  @Patch(':id')
  @CheckDishPolicy('update')
  @Roles('restaurant', 'staff')
  @ApiBearerAuth('bearer')
  @ApiOperation({
    summary: 'Update a dish owned by the authenticated restaurant.',
  })
  @ApiParam({ name: 'id', example: 1, description: 'Positive dish ID.' })
  @ApiResponse({ status: 400, description: 'The dish fields are invalid.' })
  @ApiResponse({
    status: 413,
    description: 'The request body exceeds the 16 KiB limit.',
  })
  @ApiResponse({
    status: 403,
    description: 'The restaurant cannot edit this dish.',
  })
  @ApiResponse({ status: 404, description: 'No dish exists with this ID.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDishDto,
  ): Dish {
    return this.dishService.update(id, dto);
  }

  @Post()
  @CheckDishPolicy('create')
  @Roles('restaurant', 'staff')
  @ApiOperation({ summary: 'Add a dish to a restaurant menu.' })
  @ApiCreatedResponse({ description: 'The dish was created.' })
  @ApiResponse({ status: 400, description: 'The dish fields are invalid.' })
  @ApiResponse({
    status: 413,
    description: 'The request body exceeds the 16 KiB limit.',
  })
  @ApiResponse({
    status: 403,
    description: 'The restaurant cannot create a dish for another restaurant.',
  })
  @ApiResponse({
    status: 404,
    description: 'No restaurant exists with this ID.',
  })
  create(
    @Body() dto: CreateDishDto,
    @Res({ passthrough: true }) response: Response,
  ): Dish {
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
