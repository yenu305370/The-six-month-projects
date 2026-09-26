"use client";

import { useActionState } from "react";
import { placeOrder } from "./actions";

const initialState = {
  success: false,
  errors: null,
  orderId: null,
};

export default function HomePage() {
  const [state, formAction, isPending] = useActionState(placeOrder, initialState);

  const defaultItems = [
    { dishId: "1", quantity: 2 },
    { dishId: "2", quantity: 1 },
  ];

  return (
    <main className="max-w-xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Addis Eats - Checkout</h1>

      <form action={formAction} className="space-y-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <input type="hidden" name="items" value={JSON.stringify(defaultItems)} />

        {/* Customer Name */}
        <div>
          <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-1">
            <span>Full Name</span>
            <input
              id="customerName"
              name="customerName"
              type="text"
              placeholder="Abebe Bikila"
              disabled={isPending}
              className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </label>
          {state.errors?.customerName && (
            <p className="text-red-500 text-sm mt-1">{state.errors.customerName[0]}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            <span>Email Address</span>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="abebe@example.com"
              disabled={isPending}
              className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </label>
          {state.errors?.email && (
            <p className="text-red-500 text-sm mt-1">{state.errors.email[0]}</p>
          )}
        </div>

        {/* Delivery Address */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
            <span>Delivery Address</span>
            <textarea
              id="address"
              name="address"
              rows={3}
              placeholder="Bole, House 123, Addis Ababa"
              disabled={isPending}
              className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </label>
          {state.errors?.address && (
            <p className="text-red-500 text-sm mt-1">{state.errors.address[0]}</p>
          )}
        </div>

        {state.errors?.items && (
          <div className="p-3 bg-red-50 text-red-600 rounded text-sm">
            {state.errors.items[0]}
          </div>
        )}

        {state.success && (
          <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded text-sm">
            Order submitted successfully! Order ID: <span className="font-mono font-bold">{state.orderId}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded transition disabled:opacity-50"
        >
          {isPending ? "Placing Order..." : "Confirm & Place Order"}
        </button>
      </form>
    </main>
  );
}