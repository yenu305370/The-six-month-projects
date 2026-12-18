import { Module } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { seedDishes } from '../../dishes.seed.js';
import { DishService } from './dish.service.js';
import { DishPolicy } from './dish-policy.js';
import { DishPolicyGuard } from './dish-policy.guard.js';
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
    DishPolicy,
    DishPolicyGuard,
    {
      provide: DISH_REPOSITORY,
      useFactory: () => new InMemoryDishRepository(seedDishes),
    },
    {
      provide: DishService,
      inject: [DISH_REPOSITORY, EventEmitter2],
      useFactory: (repository: DishRepository, events: EventEmitter2) =>
        new DishService(
          repository,
          new Set(seedRestaurants.map((restaurant) => restaurant.id)),
          events,
        ),
    },
  ],
  exports: [DishService, DishPolicy],
})
export class DishesModule {}
