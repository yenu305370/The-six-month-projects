import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import type { Area } from '../orders/order.types.js';
import { toPage } from '../../page.js';
import { OrderService } from '../orders/order.service.js';
import { RestaurantNotFoundError } from './restaurant.errors.js';
import { RestaurantService } from './restaurant.service.js';

@Controller('restaurants')
export class RestaurantsController {
  constructor(
    private readonly restaurantService: RestaurantService,
    private readonly orderService: OrderService,
  ) {}

  @Get()
  all() {
    return toPage(this.restaurantService.all());
  }

  @Get(':id/orders')
  orders(@Param('id', ParseIntPipe) id: number) {
    try {
      this.restaurantService.find(id);
    } catch (error) {
      if (error instanceof RestaurantNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }

    const areaByRestaurantId: Record<number, Area> = {
      1: 'Bole',
      2: 'Kirkos',
      3: 'Yeka',
      4: 'Arada',
    };
    return this.orderService.byRestaurantArea(areaByRestaurantId[id]);
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    try {
      return this.restaurantService.find(id);
    } catch (error) {
      if (error instanceof RestaurantNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }
}
