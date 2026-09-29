"use client";

import { useCart } from "./Providers";

export default function CartBadge() {
  const { cart } = useCart();
  const totalCount =
    cart?.reduce((acc, item) => acc + (item.quantity || 1), 0) || 0;

  if (totalCount === 0) return null;

  return (
    <span className="inline-flex items-center justify-center bg-amber-400 text-emerald-950 font-bold text-xs rounded-full h-5 min-w-[20px] px-1 shadow-sm">
      {totalCount}
    </span>
  );
}