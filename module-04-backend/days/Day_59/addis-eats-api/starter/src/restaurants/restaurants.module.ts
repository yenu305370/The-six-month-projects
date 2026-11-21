import { forwardRef, Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantService } from './restaurant.service.js';

@Module({
  controllers: [RestaurantsController],
  imports: [forwardRef(() => OrdersModule)],
  providers: [RestaurantService],
  exports: [RestaurantService],
})
export class RestaurantsModule {}
