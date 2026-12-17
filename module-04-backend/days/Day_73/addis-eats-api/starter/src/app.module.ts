import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LoggerModule } from 'nestjs-pino';
import { AuthModule } from './auth/auth.module.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { AppController } from './app.controller.js';
import { RolesGuard } from './common/guards/roles.guard.js';
import { OrderPolicyGuard } from './orders/order-policy.guard.js';
import { RequestThrottlerGuard } from './common/guards/request-throttler.guard.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor.js';
import { DishesModule } from './dishes/dishes.module.js';
import { loggerOptions } from '../logger.config.js';
import { OrdersModule } from './orders/orders.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';
import { SlowService } from './slow.service.js';
import { OrdersGatewayModule } from '../gateway/orders-gateway.module.js';
import { AiModule } from './ai/ai.module.js';
import { BlockController } from '../block.controller.js';
import { EventLoopLagService } from './event-loop-lag.service.js';
import { DishPolicyGuard } from './dishes/dish-policy.guard.js';
import { QueueModule } from '../queue/queue.module.js';

const isTestRuntime =
  process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';

@Module({
  imports: [
    LoggerModule.forRoot({ pinoHttp: loggerOptions }),
    EventEmitterModule.forRoot({ global: true }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'default',
          ttl: 60_000,
          limit: isTestRuntime ? 10_000 : 300,
        },
      ],
    }),
    AuthModule,
    DishesModule,
    OrdersModule,
    OrdersGatewayModule,
    RestaurantsModule,
    AiModule,
    QueueModule,
  ],
  controllers: [AppController, BlockController],
  providers: [
    SlowService,
    EventLoopLagService,
    { provide: APP_GUARD, useClass: RequestThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: OrderPolicyGuard },
    { provide: APP_GUARD, useClass: DishPolicyGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
  ],
})
export class AppModule {}
