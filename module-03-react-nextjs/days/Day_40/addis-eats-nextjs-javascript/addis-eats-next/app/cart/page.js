"use client";

import Link from "next/link";
import { useCart } from "../../components/Providers";

export default function CartPage() {
  const { cart, removeFromCart, clearCart, totalAmount } = useCart();

  if (!cart || cart.length === 0) {
    return (
      <div className="cart-box" style={{ textAlign: "center", padding: "3rem 1rem" }}>
        <h2>Your cart is empty</h2>
        <p style={{ color: "var(--text-muted)", margin: "0.5rem 0 1.5rem" }}>
          Add dishes from the menu to start your order.
        </p>
        <Link href="/menu" className="btn-primary">
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-box">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>Your Cart</h1>
        <button
          onClick={clearCart}
          style={{ background: "none", border: "none", color: "var(--error)", cursor: "pointer", fontWeight: "600" }}
        >
          Clear Cart
        </button>
      </div>

      <div className="cart-items-wrapper">
        {cart.map((item) => (
          <div key={item.id} className="cart-item-row">
            <div>
              <p style={{ fontWeight: "600" }}>{item.name}</p>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                {item.quantity} × {item.price} ETB
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontWeight: "bold", color: "var(--primary)" }}>
                {item.quantity * item.price} ETB
              </span>
              <button
                onClick={() => removeFromCart(item.id)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
                aria-label="Remove item"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="total-summary">
        <span>Total</span>
        <span style={{ color: "var(--primary)" }}>{totalAmount} ETB</span>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Link href="/checkout" className="btn-primary" style={{ padding: "0.75rem 1.5rem" }}>
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}