import { Controller, Get, Version, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiCommonErrorResponses } from './common/swagger/api-common-errors.decorator.js';
import { Public } from './auth/public.decorator.js';
import { SlowService } from './slow.service.js';

@Controller()
@ApiTags('System')
@ApiCommonErrorResponses()
export class AppController {
  constructor(private readonly slowService: SlowService) {}

  @Get()
  @Version(VERSION_NEUTRAL)
  @Public()
  @ApiOperation({ summary: 'Describe the API and its primary routes.' })
  @ApiResponse({ status: 200, description: 'API discovery information.' })
  @ApiResponse({ status: 429, description: 'The request rate limit was exceeded.' })
  getInfo() {
    return {
      name: 'Addis Eats API',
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
        'GET /api/v1/block/lag',
        'GET /api/v1/block/blocking?rows=1000000',
        'GET /api/v1/block/worker?rows=1000000',
        'POST /api/v1/ai/chat',
      ],
    };
  }

  @Get('health')
  @Version(VERSION_NEUTRAL)
  @Public()
  @SkipThrottle()
  @ApiOperation({ summary: 'Check API health.' })
  @ApiResponse({ status: 200, description: 'The API is healthy.' })
  health() {
    return { status: 'ok' };
  }

  @Get('slow')
  @ApiOperation({ summary: 'Exercise the request timeout boundary.' })
  @ApiResponse({ status: 200, description: 'The delayed operation completed.' })
  @ApiResponse({ status: 401, description: 'A valid bearer access token is required.' })
  @ApiResponse({ status: 429, description: 'The request rate limit was exceeded.' })
  async slow(): Promise<{ delayed: true }> {
    await this.slowService.wait();
    return { delayed: true };
  }
}
