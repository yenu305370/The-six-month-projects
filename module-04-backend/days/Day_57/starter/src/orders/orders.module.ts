import { Module } from '@nestjs/common';
import { seedOrders } from '../../orders.seed.js';
import {
  InMemoryOrderRepository,
  OrderService,
  ORDER_REPOSITORY,
} from './index.js';
import { OrdersController } from './orders.controller.js';

@Module({
  controllers: [OrdersController],
  providers: [
    OrderService,
    {
      provide: ORDER_REPOSITORY,
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],
  exports: [OrderService],
})
export class OrdersModule {}
