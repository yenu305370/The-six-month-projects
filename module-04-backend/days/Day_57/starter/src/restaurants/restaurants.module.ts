import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantService } from './restaurant.service.js';

@Module({
  controllers: [RestaurantsController],
  imports: [OrdersModule],
  providers: [RestaurantService],
})
export class RestaurantsModule {}
