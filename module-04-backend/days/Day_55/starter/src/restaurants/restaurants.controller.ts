import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { RestaurantNotFoundError } from './restaurant.errors.js';
import { RestaurantService } from './restaurant.service.js';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Get()
  all() {
    return this.restaurantService.all();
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
