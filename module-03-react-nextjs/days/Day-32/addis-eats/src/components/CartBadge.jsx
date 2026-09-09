import { useCartStore } from "../store/useCartStore";

export default function CartBadge() {
  const count = useCartStore((state) => state.items.length);

  return (
    <span className="cart-badge">
      🛒 Cart ({count})
    </span>
  );
}