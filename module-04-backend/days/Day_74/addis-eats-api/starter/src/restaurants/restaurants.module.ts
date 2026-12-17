import { forwardRef, Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantService } from './restaurant.service.js';
import { DishesModule } from '../dishes/dishes.module.js';

@Module({
  controllers: [RestaurantsController],
  imports: [forwardRef(() => OrdersModule), DishesModule],
  providers: [RestaurantService],
  exports: [RestaurantService],
})
export class RestaurantsModule {}
