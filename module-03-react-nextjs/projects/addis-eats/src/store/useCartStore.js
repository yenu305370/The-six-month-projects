import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (dish, options = {}) => {
        const currentItems = get().items;
        const itemKey = `${dish.id}-${options.spice || 'default'}`;
        const existingIndex = currentItems.findIndex((i) => i.cartKey === itemKey);

        if (existingIndex > -1) {
          const updated = [...currentItems];
          updated[existingIndex].quantity += 1;
          set({ items: updated });
        } else {
          set({
            items: [
              ...currentItems,
              {
                ...dish,
                cartKey: itemKey,
                quantity: 1,
                selectedOptions: options,
              },
            ],
          });
        }
      },

      updateQuantity: (cartKey, delta) => {
        const updated = get()
          .items.map((item) => {
            if (item.cartKey === cartKey) {
              const newQty = item.quantity + delta;
              return newQty > 0 ? { ...item, quantity: newQty } : null;
            }
            return item;
          })
          .filter(Boolean);
        set({ items: updated });
      },

      removeItem: (cartKey) => {
        set({ items: get().items.filter((i) => i.cartKey !== cartKey) });
      },

      clearCart: () => set({ items: [] }),

      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: 'addis-eats-cart',
    }
  )
);