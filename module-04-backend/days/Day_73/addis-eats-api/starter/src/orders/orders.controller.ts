import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiBody,
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { OrderService } from './index.js';
import { ApiCommonErrorResponses } from '../common/swagger/api-common-errors.decorator.js';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe.js';
import { Roles } from '../common/roles.decorator.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { Area, Order } from './order.types.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { FindOrdersQueryDto } from './dto/find-orders-query.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { CheckPolicy } from './check-policy.decorator.js';
import type { Page } from '../../page.js';

@Controller('orders')
@ApiTags('Orders')
@ApiBearerAuth('bearer')
@ApiCommonErrorResponses()
export class OrdersController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @Roles('customer', 'restaurant', 'courier', 'staff')
  @ApiOperation({ summary: 'List and filter customer orders.' })
  @ApiResponse({
    status: 400,
    description: 'One or more order filters are invalid.',
  })
  all(
    @Query() query: FindOrdersQueryDto,
    @Req() request: AuthenticatedRequest,
  ): Page<Partial<Order>> {
    return this.orderService.list(query, request.user);
  }

  @Get('by-area')
  @Roles('customer', 'restaurant', 'courier', 'staff')
  @ApiOperation({ summary: 'List orders in a delivery area.' })
  @ApiResponse({
    status: 400,
    description: 'The delivery area is not supported.',
  })
  byArea(
    @Query('area', ParseAreaPipe) area: Area,
    @Req() request: AuthenticatedRequest,
  ): Page<Order> {
    return this.orderService.byArea(area, request.user);
  }

  @Get(':id')
  @Roles('customer', 'restaurant', 'courier', 'staff')
  @CheckPolicy('read')
  @ApiOperation({ summary: 'Get an order by its ID.' })
  @ApiResponse({
    status: 400,
    description: 'The order ID is not a valid integer.',
  })
  @ApiResponse({ status: 404, description: 'No order exists with this ID.' })
  find(@Req() request: AuthenticatedRequest & { order: Order }) {
    return request.order;
  }

  @Patch(':id')
  @Roles('restaurant', 'courier', 'staff')
  @CheckPolicy('updateStatus')
  @ApiOperation({ summary: 'Change an order status.' })
  @ApiResponse({
    status: 400,
    description: 'The order ID or requested status is invalid.',
  })
  @ApiResponse({ status: 404, description: 'No order exists with this ID.' })
  @ApiResponse({
    status: 409,
    description: 'The order cannot transition to this status.',
  })
  updateStatus(
    @Body() dto: UpdateStatusDto,
    @Req() request: AuthenticatedRequest & { order: Order },
  ) {
    return this.orderService.updateStatus(request.order, dto.status);
  }

  @Delete(':id')
  @Roles('customer', 'staff')
  @CheckPolicy('cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel an order by its ID.' })
  @ApiNoContentResponse({ description: 'The order was cancelled.' })
  @ApiResponse({
    status: 400,
    description: 'The order ID is not a valid integer.',
  })
  delete(@Req() request: AuthenticatedRequest & { order: Order }): void {
    this.orderService.cancel(request.order);
  }

  @Post()
  @Roles('customer', 'staff')
  @ApiOperation({ summary: 'Place a restaurant delivery order.' })
  @ApiResponse({ status: 201, description: 'The order was placed.' })
  @ApiResponse({
    status: 400,
    description:
      'The order is invalid, contains a dish from another restaurant, or has an unsafe total.',
  })
  @ApiResponse({
    status: 404,
    description: 'The restaurant or one of the selected dishes does not exist.',
  })
  @ApiResponse({
    status: 409,
    description: 'The selected restaurant is closed.',
  })
  @ApiBody({
    schema: {
      example: {
        customer: 'Mimi',
        area: 'Bole',
        restaurantId: 1,
        lines: [{ dishId: 1, quantity: 1 }],
        paymentMethod: 'cash',
      },
    },
  })
  async create(
    @Body() dto: CreateOrderDto,
    @Res({ passthrough: true }) response: Response,
    @Req() request: AuthenticatedRequest,
  ) {
    const order = await this.orderService.create(dto, request.user);
    response.location(`/api/v1/orders/${order.id}`);
    return order;
  }
}
