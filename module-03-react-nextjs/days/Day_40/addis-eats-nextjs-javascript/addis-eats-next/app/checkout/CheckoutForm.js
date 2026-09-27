"use client";

import { useActionState, useState } from "react";
import { placeOrder } from "@/app/actions";

const initialState = {
  success: false,
  message: "",
  fieldErrors: {},
};

export default function CheckoutForm() {
  const [state, formAction, pending] = useActionState(
    placeOrder,
    initialState
  );

  const [touched, setTouched] = useState({});

  function markTouched(field) {
    setTouched((current) => ({
      ...current,
      [field]: true,
    }));
  }

  function showError(field) {
    return touched[field] && state.fieldErrors?.[field]?.[0];
  }

  if (state.success) {
    return (
      <div className="success-box">
        <h2>Order placed! 🎉</h2>

        <p>{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="checkout-form">
      {state.message && (
        <div className="form-message error-message">
          {state.message}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="name">Full name</label>

        <input
          id="name"
          name="name"
          type="text"
          required
          onBlur={() => markTouched("name")}
          aria-invalid={Boolean(showError("name"))}
          aria-describedby="name-error"
        />

        {showError("name") && (
          <p id="name-error" className="field-error">
            {showError("name")}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="phone">Phone number</label>

        <input
          id="phone"
          name="phone"
          type="tel"
          placeholder="0912345678"
          required
          onBlur={() => markTouched("phone")}
          aria-invalid={Boolean(showError("phone"))}
          aria-describedby="phone-error"
        />

        {showError("phone") && (
          <p id="phone-error" className="field-error">
            {showError("phone")}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="address">Delivery address</label>

        <textarea
          id="address"
          name="address"
          rows="4"
          required
          onBlur={() => markTouched("address")}
          aria-invalid={Boolean(showError("address"))}
          aria-describedby="address-error"
        />

        {showError("address") && (
          <p id="address-error" className="field-error">
            {showError("address")}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="notes">
          Delivery notes <span>(optional)</span>
        </label>

        <textarea
          id="notes"
          name="notes"
          rows="3"
          onBlur={() => markTouched("notes")}
        />
      </div>

      <button
        type="submit"
        className="button full-width"
        disabled={pending}
      >
        {pending ? "Placing order..." : "Place order"}
      </button>
    </form>
  );
}
