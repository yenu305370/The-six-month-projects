import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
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
import type { Area } from './order.types.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { FindOrdersQueryDto } from './dto/find-orders-query.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';

@Controller('orders')
@ApiTags('Orders')
@ApiBearerAuth('bearer')
@ApiCommonErrorResponses()
export class OrdersController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ApiOperation({ summary: 'List and filter customer orders.' })
  @ApiResponse({
    status: 400,
    description: 'One or more order filters are invalid.',
  })
  all(@Query() query: FindOrdersQueryDto) {
    return this.orderService.list(query);
  }

  @Get('by-area')
  @ApiOperation({ summary: 'List orders in a delivery area.' })
  @ApiResponse({
    status: 400,
    description: 'The delivery area is not supported.',
  })
  byArea(@Query('area', ParseAreaPipe) area: Area) {
    return this.orderService.byArea(area);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an order by its ID.' })
  @ApiResponse({
    status: 400,
    description: 'The order ID is not a valid integer.',
  })
  @ApiResponse({ status: 404, description: 'No order exists with this ID.' })
  find(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.find(id);
  }

  @Patch(':id')
  @Roles('staff')
  @ApiOperation({ summary: 'Change an order status (staff only).' })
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
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.orderService.updateStatus(id, dto.status);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an order by its ID.' })
  @ApiNoContentResponse({ description: 'The order was deleted if it existed.' })
  @ApiResponse({
    status: 400,
    description: 'The order ID is not a valid integer.',
  })
  delete(@Param('id', ParseIntPipe) id: number): void {
    this.orderService.delete(id);
  }

  @Post()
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
  create(
    @Body() dto: CreateOrderDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const order = this.orderService.create(dto);
    response.location(`/api/v1/orders/${order.id}`);
    return order;
  }
}
