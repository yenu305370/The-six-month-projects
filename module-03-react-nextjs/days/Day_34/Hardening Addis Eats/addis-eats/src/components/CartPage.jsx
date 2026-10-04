import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { items, increment, decrement, removeFromCart, clearCart, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <span className="cart-empty-icon">🛒</span>
        <h3>Your tray is empty</h3>
        <p>Add some dishes from the menu to get started.</p>
        <Link to="/" className="btn btn-primary">
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-page-header">
        <h2>Your Tray</h2>
        <button
          type="button"
          className="btn btn-danger-outline"
          onClick={clearCart}
        >
          Clear All
        </button>
      </div>

      {/* Item list */}
      <ul className="cart-item-list">
        {items.map((item) => (
          <li key={item.id} className="cart-item">
            <img
              src={item.image}
              alt={item.name}
              className="cart-item-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://placehold.co/80x80?text=${encodeURIComponent(item.name)}`;
              }}
            />
            <div className="cart-item-info">
              <span className="cart-item-name">{item.name}</span>
              <span className="cart-item-unit">{item.price} ETB each</span>
            </div>
            {/* Qty controls */}
            <div className="cart-item-qty">
              <button
                type="button"
                className="qty-btn"
                onClick={() => decrement(item.id)}
                aria-label={`Decrease ${item.name}`}
              >
                −
              </button>
              <span className="qty-value">{item.quantity}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => increment(item.id)}
                aria-label={`Increase ${item.name}`}
              >
                +
              </button>
            </div>
            <span className="cart-item-subtotal">
              {item.price * item.quantity} ETB
            </span>
            <button
              type="button"
              className="cart-item-remove"
              onClick={() => removeFromCart(item.id)}
              aria-label={`Remove ${item.name}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {/* Summary */}
      <div className="cart-summary">
        <div className="cart-summary-row">
          <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
          <strong>{totalPrice} ETB</strong>
        </div>
        <div className="cart-summary-row cart-summary-row--note">
          <span>Delivery fee calculated at checkout</span>
        </div>
        <Link
          to="/checkout"
          state={{ items, total: totalPrice }}
          className="btn btn-primary btn--full"
        >
          Proceed to Checkout — {totalPrice} ETB
        </Link>
        <Link to="/" className="btn btn-outline btn--full">
          ← Continue Shopping
        </Link>
      </div>
    </div>
  );
}
