import {
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  forwardRef,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import type { Area } from '../orders/order.types.js';
import { ApiCommonErrorResponses } from '../common/swagger/api-common-errors.decorator.js';
import { toPage } from '../../page.js';
import { OrderService } from '../orders/order.service.js';
import { RestaurantService } from './restaurant.service.js';
import { DishService } from '../dishes/dish.service.js';
import type { Dish } from '../dishes/dish.types.js';
import type { Page } from '../../page.js';
import type { Restaurant } from './restaurant.types.js';
import type { Order } from '../orders/order.types.js';

@Controller('restaurants')
@ApiTags('Restaurants')
@ApiCommonErrorResponses()
@ApiResponse({
  status: 429,
  description: 'The request rate limit was exceeded.',
})
@Public()
export class RestaurantsController {
  constructor(
    private readonly restaurantService: RestaurantService,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
    private readonly dishService: DishService,
  ) {}

  @Get()
  @Throttle({ default: { limit: 500, ttl: 60_000 } })
  @ApiOperation({ summary: 'List restaurants accepting or preparing orders.' })
  all(): Page<Restaurant> {
    return toPage(this.restaurantService.all());
  }

  @Get(':id/orders')
  @ApiOperation({ summary: 'List orders for a restaurant.' })
  @ApiParam({ name: 'id', example: 1, description: 'Positive restaurant ID.' })
  @ApiResponse({
    status: 400,
    description: 'The restaurant ID is not a valid integer.',
  })
  @ApiResponse({
    status: 404,
    description: 'No restaurant exists with this ID.',
  })
  orders(@Param('id', ParseIntPipe) id: number): Page<Order> {
    this.restaurantService.find(id);

    const areaByRestaurantId: Record<number, Area> = {
      1: 'Bole',
      2: 'Kirkos',
      3: 'Yeka',
      4: 'Arada',
    };
    return this.orderService.byRestaurantArea(areaByRestaurantId[id]);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a restaurant by its ID.' })
  @ApiParam({ name: 'id', example: 1, description: 'Positive restaurant ID.' })
  @ApiResponse({
    status: 400,
    description: 'The restaurant ID is not a valid integer.',
  })
  @ApiResponse({
    status: 404,
    description: 'No restaurant exists with this ID.',
  })
  find(@Param('id', ParseIntPipe) id: number): Restaurant {
    return this.restaurantService.find(id);
  }

  @Get(':id/dishes')
  @ApiOperation({ summary: 'List dishes belonging to a restaurant.' })
  @ApiParam({ name: 'id', example: 1, description: 'Positive restaurant ID.' })
  @ApiResponse({ status: 400, description: 'The restaurant ID is invalid.' })
  @ApiResponse({
    status: 404,
    description: 'No restaurant exists with this ID.',
  })
  dishes(@Param('id', ParseIntPipe) id: number): Page<Dish> {
    this.restaurantService.find(id);
    return toPage(this.dishService.all([id]));
  }
}
