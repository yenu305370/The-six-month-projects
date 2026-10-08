'use server';

import { requireAuth } from '@/lib/auth';
import { activeOrders } from '@/lib/data';
import { revalidatePath } from 'next/cache';

export async function cancelOrder(orderId) {
  const session = await requireAuth();

  const order = activeOrders.find((o) => o.id === orderId);

  if (!order) {
    return { success: false, error: 'Order not found' };
  }

  if (order.userId !== session.id) {
    return { success: false, error: 'FORBIDDEN: You do not own this order' };
  }

  order.status = 'CANCELLED';
  revalidatePath('/orders');
  return { success: true };
}