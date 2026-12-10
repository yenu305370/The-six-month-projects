import { Module } from '@nestjs/common';
import { AuthModule } from '../src/auth/auth.module.js';
import { OrdersModule } from '../src/orders/orders.module.js';
import { OrdersGateway } from './orders.gateway.js';
import { WsAuthService } from './ws-auth.js';

@Module({
  imports: [AuthModule, OrdersModule],
  providers: [OrdersGateway, WsAuthService],
})
export class OrdersGatewayModule {}
