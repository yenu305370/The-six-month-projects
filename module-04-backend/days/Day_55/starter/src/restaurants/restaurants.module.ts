import { Module } from '@nestjs/common';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantService } from './restaurant.service.js';

@Module({
  controllers: [RestaurantsController],
  providers: [RestaurantService],
})
export class RestaurantsModule {}
