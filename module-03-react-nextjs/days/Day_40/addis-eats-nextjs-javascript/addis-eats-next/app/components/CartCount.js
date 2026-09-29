"use client";

import { useCart } from "./CartProvider";

export default function CartCount() {
  const { itemCount } = useCart();

  return <span className="cart-count">{itemCount}</span>;
}
