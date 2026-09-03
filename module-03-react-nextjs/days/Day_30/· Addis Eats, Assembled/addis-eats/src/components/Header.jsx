import { useCart } from "../context/CartContext";

export function Header({ onToggleCart }) {
  const { itemCount } = useCart();

  return (
    <header className="header">
      <div className="brand">
        <h1>Addis Eats</h1>
        <span className="badge-subtitle">Fresh Flavors Delivered</span>
      </div>
      <button className="cart-badge-button" onClick={onToggleCart} aria-label="Open cart">
        🛒 Cart
        {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
      </button>
    </header>
  );
}