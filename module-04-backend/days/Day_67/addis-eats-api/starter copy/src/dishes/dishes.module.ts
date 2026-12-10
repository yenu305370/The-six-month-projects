import { Module } from '@nestjs/common';
import { seedDishes } from '../../dishes.seed.js';
import { DishService } from './dish.service.js';
import {
  DISH_REPOSITORY,
  InMemoryDishRepository,
  type DishRepository,
} from './dish.repository.js';
import { DishesController } from './dishes.controller.js';
import { seedRestaurants } from './restaurants.seed.js';

@Module({
  controllers: [DishesController],
  providers: [
    {
      provide: DISH_REPOSITORY,
      useFactory: () => new InMemoryDishRepository(seedDishes),
    },
    {
      provide: DishService,
      inject: [DISH_REPOSITORY],
      useFactory: (repository: DishRepository) =>
        new DishService(
          repository,
          new Set(seedRestaurants.map((restaurant) => restaurant.id)),
        ),
    },
  ],
  exports: [DishService],
})
export class DishesModule {}
