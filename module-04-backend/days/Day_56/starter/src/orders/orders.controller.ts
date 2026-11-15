import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { OrderNotFoundError, OrderService } from './index.js';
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

  @Get('pending')
  pending() {
    return this.orderService.pending();
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    try {
      return this.orderService.find(id);
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    try {
      return this.orderService.updateStatus(id, dto.status);
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseIntPipe) id: number): void {
    try {
      this.orderService.delete(id);
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create({
      name: dto.customer,
      ...(dto.teleBirrPhone === undefined ? {} : { phone: dto.teleBirrPhone }),
      area: dto.area,
      totalSantim: dto.totalSantim,
      dish: {
        name: 'Custom order',
        price: dto.totalSantim / 100,
      },
      status: 'pending',
    });
  }
}
