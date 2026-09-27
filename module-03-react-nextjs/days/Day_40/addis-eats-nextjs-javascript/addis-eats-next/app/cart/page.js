"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";

export default function CartPage() {
  const {
    items,
    total,
    removeItem,
    decreaseItem,
    addItem,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="container centered">
        <h1>Your cart is empty</h1>

        <p>
          Add something delicious from our menu.
        </p>

        <Link href="/menu" className="button">
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <div className="container section">
      <h1>Your Order</h1>

      <div className="cart-layout">
        <div>
          {items.map((item) => (
            <div className="cart-item" key={item.id}>
              <div className="cart-item-image">
                {item.image}
              </div>

              <div className="cart-item-info">
                <h2>{item.name}</h2>

                <p>{item.price} ETB each</p>

                <div className="quantity">
                  <button
                    type="button"
                    onClick={() => decreaseItem(item.id)}
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => addItem(item)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <strong>
                  {item.price * item.quantity} ETB
                </strong>

                <button
                  type="button"
                  className="remove-button"
                  onClick={() => removeItem(item.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{total} ETB</strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <strong>Free</strong>
          </div>

          <hr />

          <div className="summary-row total">
            <span>Total</span>
            <strong>{total} ETB</strong>
          </div>

          <Link
            href="/checkout"
            className="button full-width"
          >
            Continue to checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
