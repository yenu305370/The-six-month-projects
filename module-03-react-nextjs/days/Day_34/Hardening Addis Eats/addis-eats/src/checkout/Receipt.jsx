import { useLocation, Link } from "react-router-dom";

export default function Receipt() {
  const location = useLocation();
  const { orderNumber, items = [], total = 0, customer } = location.state || {};

  if (!orderNumber) {
    return (
      <div className="checkout-card">
        <h3>No Order Found</h3>
        <p className="empty-cart-msg">
          We couldn't find an order to show. Place an order first.
        </p>
        <Link to="/" className="btn-primary checkout-link">
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-card receipt-card">
      <div className="receipt-stamp">Order Confirmed</div>
      <h3>#{orderNumber}</h3>
      <p className="receipt-sub">
        Thanks{customer?.name ? `, ${customer.name}` : ""} — your order is on its way to the
        kitchen.
      </p>

      <ul className="checkout-summary">
        {items.map((item, idx) => (
          <li key={`${item.id}-${idx}`}>
            <span>{item.name}</span>
            <strong>{item.price} ETB</strong>
          </li>
        ))}
      </ul>

      <p className="cart-total">
        Total paid: <strong>{total} ETB</strong>
      </p>

      {customer?.address && (
        <p className="receipt-address">Delivering to {customer.address}</p>
      )}

      <Link to="/" className="btn-primary checkout-link">
        Order Something Else
      </Link>
    </div>
  );
}