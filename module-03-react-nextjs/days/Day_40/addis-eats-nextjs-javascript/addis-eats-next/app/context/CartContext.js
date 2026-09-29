"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // 1. Lazy initialize state from localStorage (avoids setState inside useEffect)
  const [cart, setCart] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("addis_cart");
        return saved ? JSON.parse(saved) : [];
      } catch (err) {
        console.error("Cart storage parse error:", err);
      }
    }
    return [];
  });

  const [orderType, setOrderType] = useState("delivery");

  // 2. Sync changes back to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("addis_cart", JSON.stringify(cart));
    }
  }, [cart]);

  // 3. Use .some() instead of .find() to satisfy SonarQube rule
  const addToCart = useCallback((dish) => {
    setCart((prev) => {
      const exists = prev.some((item) => String(item.id) === String(dish.id));
      if (exists) {
        return prev.map((item) =>
          String(item.id) === String(dish.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: dish.id,
          name: dish.name,
          price: dish.price,
          quantity: 1,
          image: dish.image,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((prev) => prev.filter((item) => String(item.id) !== String(id)));
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => String(item.id) !== String(id)));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        String(item.id) === String(id) ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = orderType === "delivery" ? 100 : 0;
  const totalAmount = subtotal + deliveryFee;
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const value = useMemo(
    () => ({
      cart,
      orderType,
      setOrderType,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      subtotal,
      deliveryFee,
      totalAmount,
      totalItemsCount,
    }),
    [
      cart,
      orderType,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      subtotal,
      deliveryFee,
      totalAmount,
      totalItemsCount,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return ctx;
}