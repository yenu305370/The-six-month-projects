// app/checkout/page.js
"use client";

import { useActionState, useEffect } from "react";
import { placeOrder } from "../actions";
import { useCart } from "../../components/Providers";

const initialState = {
  success: false,
  orderId: null,
  fieldErrors: {},
};

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const [state, formAction, isPending] = useActionState(placeOrder, initialState);

  useEffect(() => {
    if (state.success) {
      clearCart();
    }
  }, [state.success, clearCart]);

  if (state.success) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white border rounded-xl shadow-sm text-center">
        <h2 className="text-2xl font-bold text-emerald-800">Order Confirmed!</h2>
        <p className="mt-2 text-gray-600">Your order reference number is:</p>
        <code className="inline-block mt-3 px-3 py-1 bg-gray-100 rounded text-emerald-950 font-mono font-bold">
          {state.orderId}
        </code>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <form action={formAction} className="space-y-4 bg-white p-6 border rounded-lg shadow-sm">
        {/* Serialized cart contents for progressive enhancement */}
        <input type="hidden" name="items" value={JSON.stringify(cart)} />

        <div>
          <label htmlFor="name" className="block text-sm font-semibold mb-1">
            Customer Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="w-full border rounded px-3 py-2 text-sm focus:outline-emerald-600"
          />
          {state.fieldErrors?.name && (
            <p className="text-xs text-red-600 mt-1">{state.fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-semibold mb-1">
            Phone Number (Ethiopia)
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="0912345678"
            className="w-full border rounded px-3 py-2 text-sm focus:outline-emerald-600"
          />
          {state.fieldErrors?.phone && (
            <p className="text-xs text-red-600 mt-1">{state.fieldErrors.phone}</p>
          )}
        </div>

        {state.fieldErrors?.items && (
          <p className="text-xs text-red-600 mt-1">{state.fieldErrors.items}</p>
        )}

        <button
          type="submit"
          disabled={isPending || cart.length === 0}
          className="w-full py-2.5 bg-emerald-700 text-white rounded font-medium hover:bg-emerald-800 disabled:opacity-50 transition"
        >
          {isPending ? "Submitting..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}