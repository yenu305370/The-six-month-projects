import React, { useState, useRef } from "react";
import "./AddisEatsCheckout.css";

function validate(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Full name is required.";
  }

  const phoneClean = form.phone.replace(/\s+/g, "");
  if (!phoneClean) {
    errors.phone = "Phone number is required.";
  } else if (!/^(?:\+251[79]|0[79])\d{8}$/.test(phoneClean)) {
    errors.phone = "Enter a valid Ethiopian phone number (e.g. 0911223344 or 0711223344).";
  }

  if (!form.area) {
    errors.area = "Please choose a delivery sub-city.";
  }

  if (!form.address.trim()) {
    errors.address = "Specific delivery address or landmark is required.";
  }

  return errors;
}

const ORDER_TOTAL_ETB = 450;

function mockCheckoutApi(data) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (data.phone.endsWith("00")) {
        reject(new Error("Payment gateway declined transaction. Please verify card/funds."));
      } else {
        resolve({ ok: true });
      }
    }, 1200);
  });
}

export default function AddisEatsCheckout() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    area: "Bole",
    address: "",
  });

  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle");
  const [serverError, setServerError] = useState("");

  const fieldRefs = {
    name: useRef(null),
    phone: useRef(null),
    area: useRef(null),
    address: useRef(null),
  };

  const errors = validate(form);
  const hasErrors = Object.keys(errors).length > 0;
  const show = (field) => Boolean(touched[field] && errors[field]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (status === "submitting") return;

    if (hasErrors) {
      const allTouched = Object.keys(form).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {});
      setTouched(allTouched);

      const firstInvalidField = Object.keys(errors)[0];
      fieldRefs[firstInvalidField]?.current?.focus();
      return;
    }

    setStatus("submitting");
    setServerError("");

    try {
      const res = await mockCheckoutApi(form);
      if (!res.ok) throw new Error("Order service timed out. Please try again.");
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setServerError(err.message || "Failed to process order. Please retry.");
      fieldRefs.name.current?.focus();
    }
  };

  if (status === "success") {
    return (
      <section className="checkout-card" aria-live="polite">
        <div className="status-badge success-badge" aria-hidden="true">✓</div>
        <h2>Order Confirmed!</h2>
        <p>Thank you, <strong>{form.name}</strong>. Your meal is heading to <strong>{form.area}</strong>.</p>
        <p className="order-summary-box">
          <span>Amount Paid:</span>
          <strong>{ORDER_TOTAL_ETB} ETB</strong>
        </p>
        <button
          type="button"
          className="submit-btn"
          onClick={() => {
            setForm({ name: "", phone: "", area: "Bole", address: "" });
            setTouched({});
            setStatus("idle");
          }}
        >
          Place Another Order
        </button>
      </section>
    );
  }

  return (
    <div className="checkout-card">
      <header className="checkout-header">
        <h2>The Addis Eats Checkout</h2>
        <p className="order-total-tag">Total: <strong>{ORDER_TOTAL_ETB} ETB</strong></p>
      </header>

      {status === "error" && (
        <div role="alert" aria-live="assertive" className="alert-banner">
          <span className="alert-icon" aria-hidden="true">⚠</span>
          <div>
            <strong>Submission Failed</strong>
            <p>{serverError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">
            Full Name <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            ref={fieldRefs.name}
            id="name"
            name="name"
            type="text"
            placeholder="e.g. Abebe Bikila"
            value={form.name}
            onChange={handleChange}
            onBlur={() => handleBlur("name")}
            aria-invalid={show("name")}
            aria-describedby={show("name") ? "name-error" : undefined}
            disabled={status === "submitting"}
          />
          {show("name") && (
            <p id="name-error" role="alert" className="field-error">
              <span className="error-symbol" aria-hidden="true">✕ </span>
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="phone">
            Phone Number <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            ref={fieldRefs.phone}
            id="phone"
            name="phone"
            type="tel"
            placeholder="0911223344 or +251911223344"
            value={form.phone}
            onChange={handleChange}
            onBlur={() => handleBlur("phone")}
            aria-invalid={show("phone")}
            aria-describedby={show("phone") ? "phone-error" : undefined}
            disabled={status === "submitting"}
          />
          {show("phone") && (
            <p id="phone-error" role="alert" className="field-error">
              <span className="error-symbol" aria-hidden="true">✕ </span>
              {errors.phone}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="area">
            Delivery Sub-City <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <select
            ref={fieldRefs.area}
            id="area"
            name="area"
            value={form.area}
            onChange={handleChange}
            onBlur={() => handleBlur("area")}
            aria-invalid={show("area")}
            aria-describedby={show("area") ? "area-error" : undefined}
            disabled={status === "submitting"}
          >
            <option value="Bole">Bole</option>
            <option value="Kirkos">Kirkos</option>
            <option value="Yeka">Yeka</option>
            <option value="Arada">Arada</option>
            <option value="Lideta">Lideta</option>
            <option value="Nifas Silk-Lafto">Nifas Silk-Lafto</option>
            <option value="Gullele">Gullele</option>
            <option value="Akaky Kaliti">Akaky Kaliti</option>
          </select>
          {show("area") && (
            <p id="area-error" role="alert" className="field-error">
              <span className="error-symbol" aria-hidden="true">✕ </span>
              {errors.area}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="address">
            Delivery Address & Landmark <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <textarea
            ref={fieldRefs.address}
            id="address"
            name="address"
            rows="3"
            placeholder="Near Edna Mall, next to Cameroon St., House #402"
            value={form.address}
            onChange={handleChange}
            onBlur={() => handleBlur("address")}
            aria-invalid={show("address")}
            aria-describedby={show("address") ? "address-error" : undefined}
            disabled={status === "submitting"}
          />
          {show("address") && (
            <p id="address-error" role="alert" className="field-error">
              <span className="error-symbol" aria-hidden="true">✕ </span>
              {errors.address}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          aria-busy={status === "submitting"}
          className="submit-btn"
        >
          {status === "submitting"
            ? `Processing Order (${ORDER_TOTAL_ETB} ETB)...`
            : `Pay & Place Order · ${ORDER_TOTAL_ETB} ETB`}
        </button>
      </form>
    </div>
  );
}