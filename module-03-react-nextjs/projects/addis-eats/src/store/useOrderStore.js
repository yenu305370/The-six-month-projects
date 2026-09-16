import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useOrderStore = create(
  persist(
    (set, get) => ({
      orders: [
        {
          id: 'GB-1082',
          date: '2026-09-14T12:30:00Z',
          items: [
            { id: 'dish-1', name: 'Special Shekla Tibs', quantity: 2, price: 480 },
            { id: 'dish-2', name: 'Deluxe Beyaynetu Platter', quantity: 1, price: 380 }
          ],
          total: 1340,
          status: 'Delivered',
          deliveryArea: 'Bole — Atlas Hotel Area'
        }
      ],

      addOrder: (order) => set({ orders: [order, ...get().orders] }),
    }),
    {
      name: 'addis-eats-orders',
    }
  )
);