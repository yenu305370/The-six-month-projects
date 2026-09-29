"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import { useApp } from "../context/AppContext";

function OrderSuccessView({ order }) {
  return (
    <div className="container" style={{ maxWidth: "600px", textAlign: "center", padding: "4rem 1rem" }}>
      <div className="card-surface" style={{ padding: "2.5rem", borderRadius: "16px" }}>
        <h1 style={{ color: "var(--accent)", marginBottom: "0.5rem" }}>Order Confirmed!</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          Order ID: <strong>{order.id}</strong>
        </p>
        <div style={{ textAlign: "left", background: "var(--surface-alt)", padding: "1.2rem", borderRadius: "8px", marginBottom: "1.5rem", lineHeight: "1.6" }}>
          <p><strong>Order Type:</strong> {order.orderType.toUpperCase()}</p>
          <p><strong>Customer:</strong> {order.customerName} ({order.phone})</p>
          {order.orderType === "delivery" ? (
            <p><strong>Delivery Location:</strong> {order.address}</p>
          ) : (
            <p><strong>Pickup Schedule:</strong> {order.pickupTime}</p>
          )}
          <p><strong>Total Due:</strong> {order.totalAmount} ETB</p>
          <p><strong>Status:</strong> <span style={{ color: "var(--primary)", fontWeight: "bold" }}>{order.status}</span></p>
        </div>
        <Link href="/menu" className="btn btn-primary">Order More Dishes</Link>
      </div>
    </div>
  );
}

function CartItemList({ cart, updateQuantity, onRemove, orderType, setOrderType }) {
  return (
    <div className="card-surface" style={{ padding: "1.5rem", borderRadius: "12px" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1rem" }}>1. Review Dishes</h2>
      {cart.map((item) => (
        <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0", borderBottom: "1px solid var(--border)" }}>
          <div>
            <h4 style={{ margin: 0 }}>{item.name}</h4>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{item.price} ETB each</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="btn btn-outline" style={{ padding: "4px 10px" }}>-</button>
            <span style={{ fontWeight: "bold" }}>{item.quantity}</span>
            <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="btn btn-outline" style={{ padding: "4px 10px" }}>+</button>
            <button type="button" onClick={() => onRemove(item)} style={{ border: "none", background: "transparent", color: "var(--danger)", cursor: "pointer", marginLeft: "10px", fontSize: "1.1rem" }}>✕</button>
          </div>
        </div>
      ))}

      <h2 style={{ fontSize: "1.3rem", marginTop: "2rem", marginBottom: "1rem" }}>2. Choose Fulfillment</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <button
          type="button"
          onClick={() => setOrderType("delivery")}
          className={`fulfillment-toggle-btn ${orderType === "delivery" ? "active" : ""}`}
        >
          🚚 Delivery (+100 ETB)
        </button>
        <button
          type="button"
          onClick={() => setOrderType("takeaway")}
          className={`fulfillment-toggle-btn ${orderType === "takeaway" ? "active" : ""}`}
        >
          🛍️ Takeaway / Pickup (Free)
        </button>
      </div>
    </div>
  );
}

function CheckoutForm({ orderType, subtotal, deliveryFee, totalAmount, onSubmit, loading, error }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    pickupTime: "In 20 minutes",
    instructions: "",
  });

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(formData);
  }

  let buttonLabel = `Place ${orderType === "delivery" ? "Delivery" : "Takeaway"} Order`;
  if (loading) {
    buttonLabel = "Placing Order...";
  }

  return (
    <div className="card-surface" style={{ padding: "1.5rem", borderRadius: "12px", height: "fit-content" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1rem" }}>3. Customer Details</h2>
      {error && <div style={{ color: "var(--danger)", background: "var(--danger-subtle)", padding: "8px 12px", borderRadius: "6px", marginBottom: "1rem", fontSize: "0.9rem" }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
        <label htmlFor="customer-name-input" className="form-label">Full Name</label>
        <input
          id="customer-name-input"
          required
          type="text"
          placeholder="Abebe Kebede"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />

        <label htmlFor="customer-phone-input" className="form-label">Phone Number</label>
        <input
          id="customer-phone-input"
          required
          type="tel"
          placeholder="0911223344"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />

        {orderType === "delivery" ? (
          <>
            <label htmlFor="delivery-address-input" className="form-label">Delivery Address / Landmark</label>
            <textarea
              id="delivery-address-input"
              required
              rows={2}
              placeholder="Bole, near Edna Mall"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </>
        ) : (
          <>
            <label htmlFor="pickup-preference-input" className="form-label">Pickup Time Preference</label>
            <select
              id="pickup-preference-input"
              value={formData.pickupTime}
              onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
            >
              <option value="In 20 minutes">Ready in 20 minutes</option>
              <option value="In 45 minutes">Ready in 45 minutes</option>
              <option value="In 1 hour">Ready in 1 hour</option>
            </select>
          </>
        )}

        <label htmlFor="special-instructions-input" className="form-label">Special Instructions</label>
        <input
          id="special-instructions-input"
          type="text"
          placeholder="Extra berbere, milder spice, etc."
          value={formData.instructions}
          onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
        />

        <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0.8rem 0" }} />

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
          <span>Subtotal:</span>
          <span>{subtotal} ETB</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
          <span>Delivery:</span>
          <span>{deliveryFee === 0 ? "FREE" : `${deliveryFee} ETB`}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.2rem", fontWeight: "bold", marginTop: "0.4rem" }}>
          <span>Total:</span>
          <span style={{ color: "var(--accent)" }}>{totalAmount} ETB</span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{ marginTop: "1rem", width: "100%", padding: "12px" }}
        >
          {buttonLabel}
        </button>
      </form>
    </div>
  );
}

export default function CartCheckoutPage() {
  const {
    cart,
    orderType,
    setOrderType,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryFee,
    totalAmount,
  } = useCart();
  const { notify } = useApp();

  const [loading, setLoading] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [error, setError] = useState("");

  function handleItemRemove(item) {
    removeFromCart(item.id);
    notify(`Removed ${item.name} from cart`, "info");
  }

  async function handleOrderSubmit(formData) {
    setError("");

    if (cart.length === 0) {
      setError("Please add at least one dish to the cart.");
      return;
    }

    if (orderType === "delivery" && !formData.address.trim()) {
      setError("Please provide a delivery address.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        customerName: formData.name,
        phone: formData.phone,
        orderType,
        address: orderType === "delivery" ? formData.address : "COUNTER-PICKUP",
        pickupTime: orderType === "takeaway" ? formData.pickupTime : undefined,
        instructions: formData.instructions,
        items: cart,
        subtotal,
        deliveryFee,
        totalAmount,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Failed to submit order.");
      }

      setConfirmedOrder(json.data);
      notify("Your order has been placed successfully!", "success");
      clearCart();
    } catch (err) {
      setError(err.message);
      notify(err.message || "Failed to place order", "error");
    } finally {
      setLoading(false);
    }
  }

  if (confirmedOrder) {
    return <OrderSuccessView order={confirmedOrder} />;
  }

  return (
    <div className="container" style={{ maxWidth: "1000px" }}>
      <h1 style={{ marginBottom: "1.5rem" }}>Checkout &amp; Fulfillment</h1>

      {cart.length === 0 ? (
        <div className="card-surface" style={{ textAlign: "center", padding: "4rem 1rem", borderRadius: "12px" }}>
          <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>Your cart is empty.</p>
          <Link href="/menu" className="btn btn-primary">Browse Delicious Dishes</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "2rem" }}>
          <CartItemList
            cart={cart}
            updateQuantity={updateQuantity}
            onRemove={handleItemRemove}
            orderType={orderType}
            setOrderType={setOrderType}
          />
          <CheckoutForm
            orderType={orderType}
            subtotal={subtotal}
            deliveryFee={deliveryFee}
            totalAmount={totalAmount}
            onSubmit={handleOrderSubmit}
            loading={loading}
            error={error}
          />
        </div>
      )}
    </div>
  );
}