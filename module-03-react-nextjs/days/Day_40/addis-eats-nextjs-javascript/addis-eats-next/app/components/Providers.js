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

// Custom event to synchronize changes across tabs and client components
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

export function Providers({ children }) {
  // useSyncExternalStore synchronizes localStorage without triggering
  // the 'react-hooks/set-state-in-effect' warning during mount
  const rawCart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const cart = useMemo(() => {
    try {
      return JSON.parse(rawCart);
    } catch {
      return [];
    }
  }, [rawCart]);

  const saveCart = useCallback((updatedCart) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCart));
    emitCartChange();
  }, []);

  const addToCart = useCallback(
    (dish) => {
      // Fixed S7754: Using .some() instead of .find() for membership checks
      const exists = cart.some((item) => item.id === dish.id);

      let updated;
      if (exists) {
        updated = cart.map((item) =>
          item.id === dish.id
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item
        );
      } else {
        updated = [...cart, { ...dish, quantity: 1 }];
      }

      saveCart(updated);
    },
    [cart, saveCart]
  );

  const removeFromCart = useCallback(
    (dishId) => {
      const updated = cart.filter((item) => item.id !== dishId);
      saveCart(updated);
    },
    [cart, saveCart]
  );

  const clearCart = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    emitCartChange();
  }, []);

  const totalAmount = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + item.price * (item.quantity || 1),
      0
    );
  }, [cart]);

  // Fixed S6481: Wrapping the value in useMemo prevents cascading re-renders
  const contextValue = useMemo(
    () => ({
      cart,
      addToCart,
      removeFromCart,
      clearCart,
      totalAmount,
    }),
    [cart, addToCart, removeFromCart, clearCart, totalAmount]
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
    throw new Error("useCart must be used within a Providers wrapper");
  }
  return context;
}