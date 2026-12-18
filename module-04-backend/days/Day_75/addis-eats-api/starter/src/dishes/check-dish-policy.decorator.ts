import { SetMetadata } from '@nestjs/common';

export const CHECK_DISH_POLICY_KEY = 'checkDishPolicy';
export type DishPolicyAction = 'create' | 'update';

export const CheckDishPolicy = (action: DishPolicyAction) =>
  SetMetadata(CHECK_DISH_POLICY_KEY, action);
