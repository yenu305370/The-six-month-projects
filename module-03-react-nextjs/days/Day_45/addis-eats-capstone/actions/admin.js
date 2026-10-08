'use server';

import { requireAuth } from '@/lib/auth';
import { activeOrders } from '@/lib/data';
import { revalidatePath } from 'next/cache';

export async function updateOrderStatus(orderId, newStatus) {
  const session = await requireAuth();

  if (session.role !== 'staff' && session.role !== 'admin') {
    return { success: false, error: 'FORBIDDEN: Admin permissions required' };
  }

  const order = activeOrders.find((o) => o.id === orderId);
  if (!order) {
    return { success: false, error: 'Order not found' };
  }

  order.status = newStatus;

  revalidatePath('/admin');
  revalidatePath('/orders');
  return { success: true };
}