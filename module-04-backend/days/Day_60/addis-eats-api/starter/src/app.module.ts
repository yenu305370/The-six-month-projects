import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller.js';
import { ApiKeyGuard } from './common/guards/api-key.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor.js';
import { DishesModule } from './dishes/dishes.module.js';
import { loggerOptions } from '../logger.config.js';
import { OrdersModule } from './orders/orders.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';
import { SlowService } from './slow.service.js';

@Module({
  imports: [
    LoggerModule.forRoot({ pinoHttp: loggerOptions }),
    DishesModule,
    OrdersModule,
    RestaurantsModule,
  ],
  controllers: [AppController],
  providers: [
    SlowService,
    { provide: APP_GUARD, useClass: ApiKeyGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
  ],
})
export class AppModule {}
