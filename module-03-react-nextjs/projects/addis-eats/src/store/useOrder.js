import { useState } from 'react';

const defaultOrders = [
  {
    id: 'GB-1043',
    customer: 'Selam T.',
    type: 'Delivery',
    status: 'pending',
    minutesElapsed: 9,
    paymentMethod: 'Telebirr',
    total: 860,
    items: [
      { name: 'Special Doro Wot', qty: 2, spice: 'Medium', notes: 'Extra injera' },
      { name: 'Fresh Spiced Honey Wine', qty: 1, spice: 'Classic', notes: '' },
    ],
    timestamp: '12:42 PM'
  },
  {
    id: 'GB-1047',
    customer: 'Eyob K.',
    type: 'Takeaway',
    status: 'cooking',
    minutesElapsed: 15,
    paymentMethod: 'CBE Birr',
    total: 1220,
    items: [
      { name: 'Deluxe Beyaynetu Platter', qty: 1, spice: 'Hot', notes: 'Less pepper' },
      { name: 'Awaze Tibs', qty: 1, spice: 'Extra Hot', notes: '' },
    ],
    timestamp: '12:21 PM'
  },
  {
    id: 'GB-1051',
    customer: 'Marta G.',
    type: 'Delivery',
    status: 'ready',
    minutesElapsed: 6,
    paymentMethod: 'Cash',
    total: 950,
    items: [
      { name: 'Tegabino Shiro', qty: 1, spice: 'Mild', notes: '' },
      { name: 'Addis Spiced Herbal Tea', qty: 2, spice: 'Classic', notes: '' },
    ],
    timestamp: '12:48 PM'
  },
];

const defaultStockStatus = {
  'dish-1': true,
  'dish-2': true,
  'dish-3': true,
  'dish-4': true,
  'dish-5': true,
  'dish-6': true,
  'dish-7': true,
  'dish-8': true,
  'dish-9': true,
};

export function useOrder() {
  const [orders, setOrders] = useState(defaultOrders);
  const [kitchenBusy, setKitchenBusy] = useState(false);
  const [stockStatus, setStockStatus] = useState(defaultStockStatus);

  const toggleKitchenBusy = () => setKitchenBusy((prev) => !prev);

  const advanceOrderStatus = (orderId) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;

        const statusFlow = ['pending', 'cooking', 'ready', 'completed'];
        const currentIndex = statusFlow.indexOf(order.status);
        const nextStatus = statusFlow[Math.min(currentIndex + 1, statusFlow.length - 1)];

        return { ...order, status: nextStatus };
      })
    );
  };

  const cancelOrder = (orderId) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  const toggleStock = (dishId) => {
    setStockStatus((prev) => ({
      ...prev,
      [dishId]: !prev[dishId],
    }));
  };

  return {
    orders,
    kitchenBusy,
    toggleKitchenBusy,
    advanceOrderStatus,
    cancelOrder,
    stockStatus,
    toggleStock,
  };
}
