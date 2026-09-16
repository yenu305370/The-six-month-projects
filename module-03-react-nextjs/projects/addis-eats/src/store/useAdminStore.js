import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAdminStore = create(
  persist(
    (set) => ({
      isAdminLoggedIn: true,
      kitchenBusyMode: false,

      setKitchenBusyMode: (status) => set({ kitchenBusyMode: status }),
      adminLogin: () => set({ isAdminLoggedIn: true }),
      adminLogout: () => set({ isAdminLoggedIn: false }),
    }),
    {
      name: 'addis-eats-admin',
    }
  )
);