import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: {
        name: 'Sara Mengistu',
        phone: '+251 911 234 567',
        subcity: 'Bole — Atlas Hotel Area, House #402',
      },
      isAuthenticated: true,

      login: (userData) =>
        set({
          user: userData,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'addis-eats-auth',
    }
  )
);