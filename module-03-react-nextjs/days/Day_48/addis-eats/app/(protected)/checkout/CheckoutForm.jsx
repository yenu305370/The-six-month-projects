'use client';

import { useActionState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { placeOrder } from '@/actions/orders';
import { ADDIS_NEIGHBORHOODS } from '@/lib/neighborhoods';
import { useCartStore } from '@/lib/cartStore';
import { useHydrated } from '@/lib/hooks/useHydrated';

const initialState = { error: '', orderId: '' };

function formatPrice(amount) {
  return `${amount.toLocaleString()} ETB`;
}

export default function CheckoutForm({ customerName, savedDeliveryDetails }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(placeOrder, initialState);
  const submissionLock = useRef(false);
  const hydrated = useHydrated();
  const items = useCartStore((cart) => cart.items);
  const updateQuantity = useCartStore((cart) => cart.updateQuantity);
  const removeItem = useCartStore((cart) => cart.removeItem);
  const clearCart = useCartStore((cart) => cart.clearCart);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  useEffect(() => {
    if (!pending) submissionLock.current = false;
    if (!state.orderId) return;
    clearCart();
    router.replace(`/orders/${state.orderId}`);
  }, [clearCart, pending, router, state.error, state.orderId]);

  if (!hydrated) {
    return (
      <div
        aria-label="Loading your cart"
        className="mt-8 h-48 animate-pulse rounded-3xl bg-orange-50"
      />
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed border-orange-200 bg-white p-10 text-center">
        <p className="text-lg font-extrabold text-slate-900">Your cart is empty</p>
        <p className="mt-2 text-sm text-slate-600">
          Add a few Ethiopian favorites before you check out.
        </p>
        <Link
          href="/menu"
          className="mt-5 inline-flex rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-700"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (submissionLock.current) {
          event.preventDefault();
          return;
        }
        submissionLock.current = true;
      }}
      className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]"
    >
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(items.map(({ id, quantity }) => ({ id, quantity })))}
      />

      <div className="space-y-6">
        <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900">Delivery details</h2>
          <p className="mt-1 text-sm text-slate-500">
            Ordering as {customerName}
          </p>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              <span>Neighborhood</span>
              <select
                name="neighborhood"
                required
                defaultValue={savedDeliveryDetails?.neighborhood ?? ''}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              >
                <option value="" disabled>Select your neighborhood</option>
                {ADDIS_NEIGHBORHOODS.map((neighborhood) => (
                  <option key={neighborhood} value={neighborhood}>
                    {neighborhood}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              <span>Contact phone</span>
              <input
                type="tel"
                name="phone"
                required
                minLength={7}
                maxLength={30}
                autoComplete="tel"
                defaultValue={savedDeliveryDetails?.phone ?? ''}
                placeholder="+251 9..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Your order</h2>
            <Link
              href="/menu"
              className="text-sm font-bold text-orange-700 hover:text-orange-900"
            >
              Add more
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-slate-100">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-40 flex-1">
                  <p className="font-bold text-slate-900">{item.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatPrice(item.price)} each
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, -1)}
                    aria-label={`Decrease ${item.name} quantity`}
                    className="min-h-11 min-w-11 rounded-lg border border-slate-200 font-bold text-slate-700 transition hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-sm font-bold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, 1)}
                    aria-label={`Increase ${item.name} quantity`}
                    className="min-h-11 min-w-11 rounded-lg border border-slate-200 font-bold text-slate-700 transition hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="ml-2 min-h-11 rounded-lg px-3 text-xs font-bold text-rose-600 hover:text-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                  >
                    Remove
                  </button>
                </div>
                <p className="w-full text-right text-sm font-extrabold text-slate-900 sm:w-24">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="delivery-address"
          className="scroll-mt-28 rounded-3xl border border-orange-200 bg-white p-6 shadow-sm"
          aria-labelledby="delivery-address-heading"
        >
          <h2 id="delivery-address-heading" className="text-lg font-extrabold text-slate-900">
            Delivery address
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Include your street, building, and any directions that help the rider find you.
          </p>
          <label className="mt-5 grid gap-1.5 text-sm font-semibold text-slate-700">
            <span>Where should we deliver your order?</span>
            <textarea
              name="deliveryAddress"
              required
              minLength={8}
              maxLength={300}
              rows={4}
              autoComplete="street-address"
              defaultValue={savedDeliveryDetails?.deliveryAddress ?? ''}
              placeholder="Street, building or landmark, and delivery notes"
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </label>
        </section>
      </div>

      <aside className="h-fit rounded-3xl border border-orange-100 bg-white p-6 shadow-sm lg:sticky lg:top-28">
        <h2 className="text-lg font-extrabold text-slate-900">Order summary</h2>
        <div className="mt-5 flex justify-between text-sm text-slate-600">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="mt-3 flex justify-between text-sm text-slate-600">
          <span>Delivery</span>
          <span className="font-semibold text-emerald-700">Calculated at delivery</span>
        </div>
        <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 font-extrabold text-slate-900">
          <span>Food total</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {state.error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700"
          >
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending || items.length === 0}
          className="mt-6 min-h-11 w-full rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? 'Placing your order…' : 'Place order'}
        </button>
        <p className="mt-3 text-center text-xs leading-5 text-slate-500">
          Payment is collected on delivery. Your order total is recalculated securely.
        </p>
      </aside>
    </form>
  );
}
