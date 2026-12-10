import {
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  forwardRef,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import type { Area } from '../orders/order.types.js';
import { ApiCommonErrorResponses } from '../common/swagger/api-common-errors.decorator.js';
import { toPage } from '../../page.js';
import { OrderService } from '../orders/order.service.js';
import { RestaurantService } from './restaurant.service.js';

@Controller('restaurants')
@ApiTags('Restaurants')
@ApiCommonErrorResponses()
@Public()
export class RestaurantsController {
  constructor(
    private readonly restaurantService: RestaurantService,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
  ) {}

  @Get()
  @Throttle({ default: { limit: 500, ttl: 60_000 } })
  @ApiOperation({ summary: 'List restaurants accepting or preparing orders.' })
  all() {
    return toPage(this.restaurantService.all());
  }

  @Get(':id/orders')
  @ApiOperation({ summary: 'List orders for a restaurant.' })
  @ApiResponse({
    status: 400,
    description: 'The restaurant ID is not a valid integer.',
  })
  @ApiResponse({
    status: 404,
    description: 'No restaurant exists with this ID.',
  })
  orders(@Param('id', ParseIntPipe) id: number) {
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
  @ApiResponse({
    status: 400,
    description: 'The restaurant ID is not a valid integer.',
  })
  @ApiResponse({
    status: 404,
    description: 'No restaurant exists with this ID.',
  })
  find(@Param('id', ParseIntPipe) id: number) {
    return this.restaurantService.find(id);
  }
}
