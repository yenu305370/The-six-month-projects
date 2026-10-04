import { createContext, useContext, useReducer, useCallback } from "react";

// ─── Shape ────────────────────────────────────────────────────────────────────
// cart = [{ id, name, price, category, image, quantity }, ...]

const CartContext = createContext(null);

// ─── Reducer ──────────────────────────────────────────────────────────────────
function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const existing = state.find((i) => i.id === action.dish.id);
      if (existing) {
        return state.map((i) =>
          i.id === action.dish.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...state, { ...action.dish, quantity: 1 }];
    }
    case "REMOVE":
      return state.filter((i) => i.id !== action.id);
    case "INCREMENT":
      return state.map((i) =>
        i.id === action.id ? { ...i, quantity: i.quantity + 1 } : i
      );
    case "DECREMENT":
      return state
        .map((i) =>
          i.id === action.id ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0);
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const addToCart    = useCallback((dish) => dispatch({ type: "ADD", dish }), []);
  const removeFromCart = useCallback((id) => dispatch({ type: "REMOVE", id }), []);
  const increment    = useCallback((id) => dispatch({ type: "INCREMENT", id }), []);
  const decrement    = useCallback((id) => dispatch({ type: "DECREMENT", id }), []);
  const clearCart    = useCallback(() => dispatch({ type: "CLEAR" }), []);

  const totalItems   = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice   = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, increment, decrement, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
