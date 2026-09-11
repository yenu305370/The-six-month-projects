import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

export default function AddisEatsCheckout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { items = [], total = 0 } = location.state || {};

  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [touched, setTouched] = useState(false);

  const isValid = form.name.trim() && form.phone.trim() && form.address.trim();

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid || items.length === 0) return;

    const orderNumber = `AE-${Math.floor(1000 + Math.random() * 9000)}`;
    navigate("/receipt", {
      state: { orderNumber, items, total, customer: form },
    });
  };

  if (items.length === 0) {
    return (
      <div className="checkout-card">
        <h3>Nothing to Check Out</h3>
        <p className="empty-cart-msg">
          Your tray is empty, so there's nothing to send to the kitchen yet.
        </p>
        <Link to="/" className="btn-primary checkout-link">
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-card">
      <h3>Delivery Details</h3>

      <ul className="checkout-summary">
        {items.map((item, idx) => (
          <li key={`${item.id}-${idx}`}>
            <span>{item.name}</span>
            <strong>{item.price} ETB</strong>
          </li>
        ))}
      </ul>
      <p className="cart-total">
        Total: <strong>{total} ETB</strong>
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            type="text"
            value={form.name}
            onChange={handleChange("name")}
            placeholder="Abebe Bikila"
          />
          {touched && !form.name.trim() && (
            <span className="field-error">Enter a name for the order.</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone number</label>
          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange("phone")}
            placeholder="+251 9XX XXX XXX"
          />
          {touched && !form.phone.trim() && (
            <span className="field-error">Enter a phone number for the courier.</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="address">Delivery address</label>
          <input
            id="address"
            type="text"
            value={form.address}
            onChange={handleChange("address")}
            placeholder="Bole, Addis Ababa"
          />
          {touched && !form.address.trim() && (
            <span className="field-error">Enter where the order should go.</span>
          )}
        </div>

        <button type="submit" className="submit-btn submit-btn--full">
          Place Order ({total} ETB)
        </button>
      </form>
    </div>
  );
}