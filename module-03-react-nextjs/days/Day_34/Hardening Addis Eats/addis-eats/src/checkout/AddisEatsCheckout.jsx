import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./AddisEatsCheckout.css";

const DELIVERY_AREAS = [
  { name: "Bole",               fee: 50  },
  { name: "Kazanchis",          fee: 55  },
  { name: "Old Airport",        fee: 65  },
  { name: "Sarbet",             fee: 60  },
  { name: "Mexico / Lideta",    fee: 65  },
  { name: "Piassa / Arat Kilo", fee: 75  },
  { name: "Megenagna",          fee: 60  },
  { name: "Gerji",              fee: 65  },
  { name: "CMC / Ayat",         fee: 90  },
  { name: "Lebu / Jomo",        fee: 85  },
  { name: "Summit",             fee: 95  },
];

const ETHIOPIAN_PHONE = /^(\+2519\d{8}|09\d{8})$/;

function validateForm(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Full name is required.";
  const phone = form.phone.replace(/[\s-]/g, "");
  if (!phone) errors.phone = "Phone number is required.";
  else if (!ETHIOPIAN_PHONE.test(phone))
    errors.phone = "Enter a valid Ethiopian number (e.g. 0911234567).";
  if (!form.area) errors.area = "Select a delivery area.";
  return errors;
}

// ─── Checkout skeleton ────────────────────────────────────────────────────────
function CheckoutSkeleton() {
  return (
    <div className="checkout-card" role="status" aria-label="Loading checkout">
      <div className="skeleton-block skeleton-block--heading" style={{ marginBottom: "1.5rem" }} />
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="form-group">
          <div className="skeleton-block skeleton-block--label" />
          <div className="skeleton-block skeleton-block--input" />
        </div>
      ))}
      <div className="skeleton-block skeleton-block--btn-full" />
    </div>
  );
}

export default function AddisEatsCheckout() {
  const location   = useLocation();
  const navigate   = useNavigate();
  const { clearCart } = useCart();

  const { items = [], total = 0 } = location.state || {};

  const [form, setForm] = useState({
    name: "", phone: "", area: "Bole", landmark: "", payMethod: "cash",
  });
  const [errors, setErrors]     = useState({});
  const [touched, setTouched]   = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = DELIVERY_AREAS.find((a) => a.name === form.area)?.fee ?? 50;
  const grandTotal  = total + deliveryFee;

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    const errs = validateForm(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0 || items.length === 0) return;

    setSubmitting(true);
    // Simulate a brief network delay
    setTimeout(() => {
      const orderNumber = `AE-${Math.floor(1000 + Math.random() * 9000)}`;
      clearCart();
      navigate("/receipt", {
        state: {
          orderNumber,
          items,
          subtotal: total,
          deliveryFee,
          grandTotal,
          customer: { name: form.name, phone: form.phone, area: form.area, landmark: form.landmark },
          payMethod: form.payMethod,
        },
      });
    }, 800);
  };

  if (items.length === 0) {
    return (
      <div className="checkout-card">
        <h3>Nothing to Check Out</h3>
        <p className="empty-cart-msg">Your tray is empty.</p>
        <Link to="/" className="btn btn-primary btn--full">Back to Menu</Link>
      </div>
    );
  }

  return (
    <div className="checkout-wrapper">
      {/* Order summary */}
      <div className="checkout-card checkout-summary-card">
        <h3 className="checkout-section-title">Order Summary</h3>
        <ul className="checkout-summary">
          {items.map((item, idx) => (
            <li key={`${item.id}-${idx}`}>
              <span>{item.name} × {item.quantity}</span>
              <strong>{item.price * item.quantity} ETB</strong>
            </li>
          ))}
        </ul>
        <div className="checkout-totals">
          <div className="checkout-total-row">
            <span>Subtotal</span><span>{total} ETB</span>
          </div>
          <div className="checkout-total-row">
            <span>Delivery ({form.area})</span>
            <span>{deliveryFee} ETB</span>
          </div>
          <div className="checkout-total-row checkout-total-row--grand">
            <span>Total</span><strong>{grandTotal} ETB</strong>
          </div>
        </div>
      </div>

      {/* Delivery form */}
      <div className="checkout-card">
        <h3 className="checkout-section-title">Delivery Details</h3>
        <form onSubmit={handleSubmit} noValidate>

          {/* Name */}
          <div className="form-group">
            <label htmlFor="co-name">Full Name <span className="required-mark">*</span></label>
            <input
              id="co-name" type="text"
              value={form.name} onChange={handleChange("name")}
              placeholder="Abebe Bikila"
              aria-invalid={touched && !!errors.name}
            />
            {touched && errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label htmlFor="co-phone">Phone Number <span className="required-mark">*</span></label>
            <input
              id="co-phone" type="tel"
              value={form.phone} onChange={handleChange("phone")}
              placeholder="0911234567"
              aria-invalid={touched && !!errors.phone}
            />
            {touched && errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          {/* Area */}
          <div className="form-group">
            <label htmlFor="co-area">Delivery Area <span className="required-mark">*</span></label>
            <select
              id="co-area"
              value={form.area} onChange={handleChange("area")}
              aria-invalid={touched && !!errors.area}
            >
              {DELIVERY_AREAS.map((a) => (
                <option key={a.name} value={a.name}>
                  {a.name} — ETB {a.fee}
                </option>
              ))}
            </select>
            {touched && errors.area && <span className="field-error">{errors.area}</span>}
          </div>

          {/* Landmark */}
          <div className="form-group">
            <label htmlFor="co-landmark">Landmark / House No. (optional)</label>
            <input
              id="co-landmark" type="text"
              value={form.landmark} onChange={handleChange("landmark")}
              placeholder="Near Edna Mall, behind the blue gate…"
            />
          </div>

          {/* Payment method */}
          <div className="form-group">
            <label>Payment Method</label>
            <div className="pay-options">
              <label className={`pay-option${form.payMethod === "telebirr" ? " pay-option--active" : ""}`}>
                <input
                  type="radio" name="payMethod" value="telebirr"
                  checked={form.payMethod === "telebirr"}
                  onChange={handleChange("payMethod")}
                />
                <span className="pay-option-icon pay-option-icon--telebirr">t</span>
                <span>Telebirr</span>
              </label>
              <label className={`pay-option${form.payMethod === "cash" ? " pay-option--active" : ""}`}>
                <input
                  type="radio" name="payMethod" value="cash"
                  checked={form.payMethod === "cash"}
                  onChange={handleChange("payMethod")}
                />
                <span className="pay-option-icon pay-option-icon--cash">💵</span>
                <span>Cash on Delivery</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn--full submit-btn"
            disabled={submitting}
          >
            {submitting ? "Placing Order…" : `Place Order — ${grandTotal} ETB`}
          </button>

        </form>
      </div>
    </div>
  );
}
