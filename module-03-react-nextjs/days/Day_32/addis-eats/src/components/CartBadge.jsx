import { Link } from "react-router-dom";
import { useCartStore } from "../store/cartStore";

export default function CartBadge() {
  const count = useCartStore((state) => state.items.length);

  return (
    <Link to="/cart" style={{ textDecoration: "none", color: "inherit" }}>
      🛒 Cart ({count})
    </Link>
  );
}