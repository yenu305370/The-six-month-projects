import { useCart } from "../context/CartContext";

export function CheckoutPanel({ isOpen, onClose }) {
  const { items, total, dispatch } = useCart();

  if (!isOpen) return null;

  return (
    <aside className="checkout-drawer" aria-label="Checkout summary">
      <div className="drawer-header">
        <h2>Your Order</h2>
        <button className="close-btn" onClick={onClose} aria-label="Close cart">
          &times;
        </button>
      </div>

      <div className="drawer-content">
        {items.length === 0 ? (
          <p className="empty-cart-msg">Your tray is empty.</p>
        ) : (
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <div>
                  <span className="item-name">{item.name}</span>
                  <span className="item-qty"> × {item.quantity}</span>
                  <div className="item-cost">
                    {(item.price * item.quantity).toLocaleString()} ETB
                  </div>
                </div>
                <button
                  className="remove-btn"
                  onClick={() => dispatch({ type: "remove", id: item.id })}
                  aria-label={`Remove ${item.name}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="drawer-footer">
        <div className="total-row">
          <span>Grand Total:</span>
          <strong>{total.toLocaleString()} ETB</strong>
        </div>
        <div className="action-row">
          <button
            className="clear-btn"
            disabled={items.length === 0}
            onClick={() => dispatch({ type: "clear" })}
          >
            Clear
          </button>
          <button
            className="checkout-btn"
            disabled={items.length === 0}
            onClick={() => alert(`Order placed! Total: ${total.toLocaleString()} ETB`)}
          >
            Checkout
          </button>
        </div>
      </footer>
    </aside>
  );
}