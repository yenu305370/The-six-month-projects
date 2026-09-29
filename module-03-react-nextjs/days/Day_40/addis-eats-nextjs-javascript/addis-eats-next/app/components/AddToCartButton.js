"use client";

import { useCart } from "./Providers";

export default function AddToCartButton({ dish }) {
  const { addToCart } = useCart();

  return (
    <button
      type="button"
      onClick={() => {
        alert("Button clicked successfully!");
        if (addToCart && dish) {
          addToCart(dish);
        }
      }}
      style={{
        backgroundColor: "#065f46",
        color: "#ffffff",
        padding: "8px 16px",
        borderRadius: "6px",
        cursor: "pointer",
        border: "none",
        zIndex: 9999,
        position: "relative"
      }}
    >
      Add to Order
    </button>
  );
}