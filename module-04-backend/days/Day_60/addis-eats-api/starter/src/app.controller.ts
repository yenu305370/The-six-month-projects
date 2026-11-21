import { Controller, Get, Version, VERSION_NEUTRAL } from '@nestjs/common';
import { SlowService } from './slow.service.js';

@Controller()
export class AppController {
  constructor(private readonly slowService: SlowService) {}

  @Get()
  @Version(VERSION_NEUTRAL)
  getInfo() {
    return {
      name: 'Day 60 Addis Eats API',
      endpoints: [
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

  @Get('slow')
  async slow(): Promise<{ delayed: true }> {
    await this.slowService.wait();
    return { delayed: true };
  }
}
