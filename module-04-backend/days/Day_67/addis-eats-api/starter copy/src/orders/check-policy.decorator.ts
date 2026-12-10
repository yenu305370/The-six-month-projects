import { SetMetadata } from '@nestjs/common';
import type { OrderPolicyAction } from './order-policy.js';

export const CHECK_POLICY_KEY = 'order-policy';
export const CheckPolicy = (action: OrderPolicyAction) =>
  SetMetadata(CHECK_POLICY_KEY, action);
