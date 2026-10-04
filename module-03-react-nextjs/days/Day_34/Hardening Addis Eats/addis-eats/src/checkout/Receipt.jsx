import { useLocation, Link } from "react-router-dom";

export default function Receipt() {
  const location = useLocation();
  const {
    orderNumber,
    items = [],
    subtotal = 0,
    deliveryFee = 0,
    grandTotal = 0,
    customer,
    payMethod,
  } = location.state || {};

  if (!orderNumber) {
    return (
      <div className="checkout-card">
        <h3>No Order Found</h3>
        <p className="empty-cart-msg">
          We couldn't find an order to display. Please place an order first.
        </p>
        <Link to="/" className="btn btn-primary btn--full">Back to Menu</Link>
      </div>
    );
  }

  const payLabel = payMethod === "telebirr" ? "Telebirr" : "Cash on Delivery";

  return (
    <div className="receipt-wrapper">
      <div className="receipt-card">

        {/* Success stamp */}
        <div className="receipt-stamp">
          <div className="receipt-stamp-icon">✓</div>
          <h2>Order Confirmed!</h2>
          <p className="receipt-order-num">#{orderNumber}</p>
        </div>

        {/* Customer info */}
        <div className="receipt-section">
          <h4>Delivering to</h4>
          <p><strong>{customer?.name}</strong></p>
          <p>{customer?.phone}</p>
          <p>{customer?.area}{customer?.landmark ? ` — ${customer.landmark}` : ""}</p>
        </div>

        {/* Items */}
        <div className="receipt-section">
          <h4>Items ordered</h4>
          <ul className="checkout-summary">
            {items.map((item, idx) => (
              <li key={`${item.id}-${idx}`}>
                <span>{item.name} × {item.quantity}</span>
                <strong>{item.price * item.quantity} ETB</strong>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <div className="receipt-section">
          <div className="checkout-totals">
            <div className="checkout-total-row">
              <span>Subtotal</span><span>{subtotal} ETB</span>
            </div>
            <div className="checkout-total-row">
              <span>Delivery fee</span><span>{deliveryFee} ETB</span>
            </div>
            <div className="checkout-total-row checkout-total-row--grand">
              <span>Total paid</span>
              <strong>{grandTotal} ETB</strong>
            </div>
            <div className="checkout-total-row">
              <span>Payment</span><span>{payLabel}</span>
            </div>
          </div>
        </div>

        {/* ETA note */}
        <p className="receipt-eta">
          🚴 Your order is on its way — estimated arrival in <strong>30–45 min</strong>.
        </p>

        <Link to="/" className="btn btn-primary btn--full">
          Order Something Else
        </Link>

      </div>
    </div>
  );
}
