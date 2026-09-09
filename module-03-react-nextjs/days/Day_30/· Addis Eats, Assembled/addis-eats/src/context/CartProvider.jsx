/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useReducer, useMemo } from "react";
import { cartReducer } from "./cartReducer";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const total = useMemo(() => {
    return state.items.reduce((s, d) => s + (Number(d.price) || 0), 0);
  }, [state.items]);

  const value = useMemo(
    () => ({
      items: state.items,
      itemCount: state.items.length,
      dispatch,
      total,
    }),
    [state.items, total]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

export default CartProvider;