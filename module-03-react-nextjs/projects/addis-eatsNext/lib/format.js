export { formatDateTime, formatETB } from './formatters';

export function formatOrderStatus(status) {
  const labels = {
    PENDING: 'Order received',
    PREPARING: 'Being prepared',
    ON_THE_WAY: 'On the way',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
  };
  return labels[status] ?? 'Status updated';
}

