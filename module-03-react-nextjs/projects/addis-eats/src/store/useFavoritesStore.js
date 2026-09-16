import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useFavoritesStore = create(
  persist(
    (set, get) => ({
      favorites: [],

      toggleFavorite: (dish) => {
        const exists = get().favorites.some((d) => d.id === dish.id);
        if (exists) {
          set({ favorites: get().favorites.filter((d) => d.id !== dish.id) });
        } else {
          set({ favorites: [...get().favorites, dish] });
        }
      },

      isFavorite: (dishId) => get().favorites.some((d) => d.id === dishId),
    }),
    {
      name: 'addis-eats-favorites',
    }
  )
);