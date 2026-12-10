import { forwardRef, Module } from '@nestjs/common';
import { DishesModule } from '../dishes/dishes.module.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';
import { seedOrders } from '../../orders.seed.js';
import {
  InMemoryOrderRepository,
  OrderService,
  ORDER_REPOSITORY,
} from './index.js';
import { OrdersController } from './orders.controller.js';
import { OrderPolicy } from './order-policy.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [
    DishesModule,
    forwardRef(() => RestaurantsModule),
    NotificationsModule,
  ],
  controllers: [OrdersController],
  providers: [
    OrderService,
    OrderPolicy,
    {
      provide: ORDER_REPOSITORY,
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],
  exports: [OrderService, OrderPolicy],
})
export class OrdersModule {}
