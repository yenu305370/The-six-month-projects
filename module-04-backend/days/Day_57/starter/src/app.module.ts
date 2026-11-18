import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { DishesModule } from './dishes/dishes.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';

@Module({
  imports: [DishesModule, OrdersModule, RestaurantsModule],
  controllers: [AppController],
})
export class AppModule {}
