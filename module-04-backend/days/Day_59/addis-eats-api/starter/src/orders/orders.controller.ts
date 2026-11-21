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
import type { Response } from 'express';
import { OrderService } from './index.js';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe.js';
import { Roles } from '../common/roles.decorator.js';
import type { Area } from './order.types.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { FindOrdersQueryDto } from './dto/find-orders-query.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  all(@Query() query: FindOrdersQueryDto) {
    return this.orderService.list(query);
  }

  @Get('by-area')
  byArea(@Query('area', ParseAreaPipe) area: Area) {
    return this.orderService.byArea(area);
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.find(id);
  }

  @Patch(':id')
  @Roles('staff')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.orderService.updateStatus(id, dto.status);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseIntPipe) id: number): void {
    this.orderService.delete(id);
  }

  @Post()
  create(
    @Body() dto: CreateOrderDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const order = this.orderService.create(dto);
    response.location(`/api/v1/orders/${order.id}`);
    return order;
  }
}
