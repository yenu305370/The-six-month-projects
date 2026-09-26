"use client";

import { useCart } from "@/app/providers";

export default function DishCardAction({ dish }) {
  const { addToCart } = useCart();

  return (
    <button
      type="button"
      onClick={() => addToCart(dish)}
      className="mt-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded text-sm font-medium transition-colors"
    >
      Add to Order
    </button>
  );
}