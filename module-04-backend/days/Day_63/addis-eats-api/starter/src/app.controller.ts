import { Controller, Get, Version, VERSION_NEUTRAL } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from './auth/public.decorator.js';
import { SlowService } from './slow.service.js';

@Controller()
export class AppController {
  constructor(private readonly slowService: SlowService) {}

  @Get()
  @Version(VERSION_NEUTRAL)
  @Public()
  getInfo() {
    return {
      name: 'Day 63 Addis Eats API',
      endpoints: [
        'POST /api/v1/auth/register',
        'POST /api/v1/auth/login',
        'POST /api/v1/auth/refresh',
        'GET /api/v1/auth/me',
        'GET /health',
        'GET /api/v1/dishes',
        'GET /api/v1/dishes/:id',
        'GET /api/v1/dishes?restaurantId=1',
        'POST /api/v1/dishes',
        'GET /api/v1/orders',
        'GET /api/v1/orders?status=pending',
        'GET /api/v1/orders/:id',
        'PATCH /api/v1/orders/:id',
        'DELETE /api/v1/orders/:id',
        'POST /api/v1/orders',
        'GET /api/v1/restaurants',
        'GET /api/v1/restaurants/:id',
        'GET /api/v1/restaurants/:id/orders',
        'GET /api/v1/orders/by-area?area=Bole',
        'GET /api/v1/slow',
      ],
    };
  }

  @Get('health')
  @Version(VERSION_NEUTRAL)
  @Public()
  @SkipThrottle()
  health() {
    return { status: 'ok' };
  }

  @Get('slow')
  async slow(): Promise<{ delayed: true }> {
    await this.slowService.wait();
    return { delayed: true };
  }
}
