import { SetMetadata } from '@nestjs/common';

export const CHECK_DISH_POLICY_KEY = 'checkDishPolicy';

export const CheckDishPolicy = () =>
  SetMetadata(CHECK_DISH_POLICY_KEY, true);
