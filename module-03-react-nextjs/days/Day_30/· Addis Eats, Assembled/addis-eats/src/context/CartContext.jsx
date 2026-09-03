import { createContext, useContext, useReducer, useMemo } from "react";
import { cartReducer, initialCartState } from "./cartReducer";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);

  const total = useMemo(() => {
    return state.items.reduce(
      (sum, item) => sum + item.price * (item.quantity || 1),
      0
    );
  }, [state.items]);

  const itemCount = useMemo(() => {
    return state.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [state.items]);

  const value = useMemo(
    () => ({
      items: state.items,
      dispatch,
      total,
      itemCount,
    }),
    [state.items, total, itemCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}