import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getInfo() {
    return {
      name: 'Day 56 Addis Eats API',
      endpoints: [
        'GET /api/dishes',
        'GET /api/dishes/:id',
        'GET /api/dishes?restaurantId=1',
        'POST /api/dishes',
        'GET /api/orders',
        'GET /api/orders/pending',
        'GET /api/orders/:id',
        'PATCH /api/orders/:id/status',
        'DELETE /api/orders/:id',
        'POST /api/orders',
        'GET /api/restaurants',
        'GET /api/restaurants/:id',
        'GET /api/restaurants/:id/orders',
      ],
    };
  }
}
