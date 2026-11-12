import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
} from "@nestjs/common";
import { OrderNotFoundError, OrderService } from "./index.js";
import { CreateOrderDto } from "./dto/create-order.dto.js";

@Controller("orders")
export class OrdersController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  all() {
    return this.orderService.all();
  }

  @Get(":id")
  find(@Param("id", ParseIntPipe) id: number) {
    try {
      return this.orderService.find(id);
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
      ...(dto.teleBirrPhone === undefined
        ? {}
        : { phone: dto.teleBirrPhone }),
      area: dto.area,
      totalSantim: dto.totalSantim,
      dish: {
        name: "Custom order",
        price: dto.totalSantim / 100,
      },
      status: "pending",
    });
  }
}
