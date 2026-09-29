"use client";

import {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useSyncExternalStore,
} from "react";

const CartContext = createContext(null);

const STORAGE_KEY = "addis_cart";

// Custom event to synchronize changes across tabs and local state
function emitCartChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cart-updated"));
  }
}

function subscribe(callback) {
  window.addEventListener("cart-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cart-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY) || "[]";
}

function getServerSnapshot() {
  return "[]";
}

export function CartProvider({ children }) {
  // Eliminates setState in useEffect: cleanly hydrates without cascading re-renders
  const rawCart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const items = useMemo(() => {
    try {
      return JSON.parse(rawCart);
    } catch {
      return [];
    }
  }, [rawCart]);

  const saveItems = useCallback((newItems) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
    emitCartChange();
  }, []);

  const addToCart = useCallback(
    (dish) => {
      // S7754 fix: using .some() instead of .find() for boolean check
      const exists = items.some((item) => item.id === dish.id);

      let updated;
      if (exists) {
        updated = items.map((item) =>
          item.id === dish.id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
        );
      } else {
        updated = [...items, { ...dish, quantity: 1 }];
      }

      saveItems(updated);
    },
    [items, saveItems]
  );

  const updateQuantity = useCallback(
    (dishId, quantity) => {
      if (quantity <= 0) {
        const updated = items.filter((item) => item.id !== dishId);
        saveItems(updated);
        return;
      }

      const updated = items.map((item) =>
        item.id === dishId ? { ...item, quantity } : item
      );
      saveItems(updated);
    },
    [items, saveItems]
  );

  const removeFromCart = useCallback(
    (dishId) => {
      const updated = items.filter((item) => item.id !== dishId);
      saveItems(updated);
    },
    [items, saveItems]
  );

  const clearCart = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    emitCartChange();
  }, []);

  const totalAmount = useMemo(() => {
    return items.reduce((acc, item) => acc + item.price * (item.quantity || 1), 0);
  }, [items]);

  const totalCount = useMemo(() => {
    return items.reduce((acc, item) => acc + (item.quantity || 1), 0);
  }, [items]);

  // S6481 fix: memoize context value object to prevent cascading renders downstream
  const contextValue = useMemo(
    () => ({
      items,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      totalAmount,
      totalCount,
    }),
    [items, addToCart, updateQuantity, removeFromCart, clearCart, totalAmount, totalCount]
  );

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}