import { useState } from "react";
import { dishes as initialDishes } from "./data";
import "./App.css";

function CategoryBar({ categories, selectedCat, onSelectCat, searchTerm, onSearchChange }) {
  return (
    <div className="controls-container">
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search dishes, stews, drinks..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="search-input"
        />
        {searchTerm && (
          <button type="button" className="btn-search-clear" onClick={() => onSearchChange("")}>
            ×
          </button>
        )}
      </div>

      <nav className="category-grid-bar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`nav-chip ${selectedCat === cat ? "active" : ""}`}
            onClick={() => onSelectCat(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Dish({ dish, cartQty, onAddToCart, onToggleFinished, onDeleteDish }) {
  const isFinished = dish.isFinished;

  return (
    <article className={`dish-card ${isFinished ? "dish-finished" : ""}`}>
      <div className="dish-header">
        <span className="dish-category-tag">{dish.category}</span>
        
        <div className="dish-actions-cluster">
          <label className="status-toggle" title="Toggle item availability">
            <span className="status-text">{isFinished ? "Finished" : "Available"}</span>
            <input
              type="checkbox"
              checked={!isFinished}
              onChange={() => onToggleFinished(dish.id)}
            />
            <span className="slider round"></span>
          </label>

          <button
            type="button"
            className={`btn-delete ${isFinished ? "btn-delete-highlight" : ""}`}
            onClick={() => onDeleteDish(dish.id)}
            title="Delete this dish"
          >
            🗑
          </button>
        </div>
      </div>

      <div className="dish-body">
        <h3 className="dish-title">
          {dish.name}
          {cartQty > 0 && <span className="dish-qty-badge">×{cartQty}</span>}
        </h3>
        <p className="dish-description">{dish.description}</p>
      </div>

      <div className="dish-footer">
        <span className="dish-price">
          {dish.price} <small>ETB</small>
        </span>
        <button
          type="button"
          className="btn-select"
          disabled={isFinished}
          onClick={() => onAddToCart(dish)}
        >
          {isFinished ? "Sold Out" : "+ Add"}
        </button>
      </div>
    </article>
  );
}

function DishList({ dishes, cart, onAddToCart, onToggleFinished, onDeleteDish }) {
  if (dishes.length === 0) {
    return (
      <div className="empty-catalog">
        <p>No dishes match your search or category selection.</p>
      </div>
    );
  }

  return (
    <div className="dish-grid">
      {dishes.map((dish) => (
        <Dish
          key={dish.id}
          dish={dish}
          cartQty={cart[dish.id]?.quantity || 0}
          onAddToCart={onAddToCart}
          onToggleFinished={onToggleFinished}
          onDeleteDish={onDeleteDish}
        />
      ))}
    </div>
  );
}

function Menu({ dishList, cart, onAddToCart, onToggleFinished, onDeleteDish }) {
  const [category, setCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const categories = ["All", "Fasting", "Non-Fasting", "Grill", "Drinks"];

  const filteredDishes = dishList.filter((dish) => {
    const matchesCategory = category === "All" || dish.category === category;
    const matchesSearch =
      dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="catalog-section">
      <CategoryBar
        categories={categories}
        selectedCat={category}
        onSelectCat={setCategory}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />
      <DishList
        dishes={filteredDishes}
        cart={cart}
        onAddToCart={onAddToCart}
        onToggleFinished={onToggleFinished}
        onDeleteDish={onDeleteDish}
      />
    </section>
  );
}

// Dedicated Cart Summary Component
function CartSummary({ cart, onUpdateQty, onClearCart, total }) {
  const items = Object.values(cart);

  return (
    <div className="cart-summary-section">
      <div className="sidebar-header">
        <div>
          <h2 className="panel-title">Cart Summary</h2>
          <p className="panel-subtitle">Itemized Selection</p>
        </div>
        {items.length > 0 && (
          <button type="button" className="btn-text-action" onClick={onClearCart}>
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="sidebar-empty">
          <p>Your cart is empty.</p>
          <small>Click "+ Add" on any dish to start building your order.</small>
        </div>
      ) : (
        <div className="cart-list">
          {items.map((item) => (
            <div key={item.id} className="cart-line-item">
              <div className="item-meta">
                <span className="item-name">{item.name}</span>
                <span className="item-rate">{item.price} ETB × {item.quantity}</span>
              </div>
              <div className="item-controls">
                <button
                  type="button"
                  className="btn-counter"
                  onClick={() => onUpdateQty(item.id, -1)}
                >
                  −
                </button>
                <span className="counter-val">{item.quantity}</span>
                <button
                  type="button"
                  className="btn-counter"
                  onClick={() => onUpdateQty(item.id, 1)}
                >
                  +
                </button>
              </div>
              <span className="item-subtotal">{item.price * item.quantity} ETB</span>
            </div>
          ))}
        </div>
      )}

      <div className="folio-divider" />

      <div className="summary-breakdown">
        <div className="summary-row">
          <span>Item Count</span>
          <span>{items.reduce((sum, i) => sum + i.quantity, 0)} items</span>
        </div>
        <div className="summary-row">
          <span>Subtotal</span>
          <span>{total} ETB</span>
        </div>
        <div className="summary-row summary-grand-total">
          <span>Order Total</span>
          <span className="total-highlight">{total} ETB</span>
        </div>
      </div>
    </div>
  );
}

function CartPanel({ cart, onUpdateQty, onClearCart, total, onCheckout }) {
  const items = Object.values(cart);
  const [form, setForm] = useState({ name: "", phone: "", area: "Bole" });

  const isTeleBirrValid = /^(09|07)\d{8}$/.test(form.phone);
  const canSubmit = isTeleBirrValid && form.name.trim().length > 0 && items.length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    onCheckout(form);
    setForm({ name: "", phone: "", area: "Bole" });
  };

  return (
    <aside className="checkout-sidebar">
      {/* 1. Cart Summary with line items and subtotal */}
      <CartSummary
        cart={cart}
        onUpdateQty={onUpdateQty}
        onClearCart={onClearCart}
        total={total}
      />

      {/* 2. Dispatch / Checkout Form */}
      <form onSubmit={handleFormSubmit} className="dispatch-form">
        <div className="form-field">
          <label htmlFor="name">Recipient Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="e.g. Abebe Bikila"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="phone">TeleBirr Mobile</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="09XXXXXXXX or 07XXXXXXXX"
            value={form.phone}
            onChange={handleChange}
            className={form.phone.length > 0 && !isTeleBirrValid ? "invalid" : ""}
            required
          />
          {form.phone.length > 0 && !isTeleBirrValid && (
            <span className="field-hint error">Enter valid 10-digit 09/07 number</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="area">Dispatch District</label>
          <select id="area" name="area" value={form.area} onChange={handleChange}>
            <option value="Bole">Bole</option>
            <option value="Kazanchis">Kazanchis</option>
            <option value="Old Airport">Old Airport</option>
            <option value="Piassa">Piassa</option>
            <option value="CMC">CMC</option>
            <option value="Sarbet">Sarbet</option>
          </select>
        </div>

        <button type="submit" className="btn-checkout" disabled={!canSubmit}>
          {items.length === 0 ? "Select Items to Proceed" : `Authorize via TeleBirr (${total} ETB)`}
        </button>
      </form>
    </aside>
  );
}

function ConfirmationModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-sheet">
        <div className="modal-badge-check">✓</div>
        <span className="modal-pretitle">Transaction Successful</span>
        <h2 className="modal-title">Receipt #{order.orderId}</h2>
        <p className="modal-subtext">
          Dispatch confirmed for <strong>{order.customer.name}</strong> to <strong>{order.customer.area}</strong>.
        </p>

        <div className="receipt-box">
          <div className="receipt-row">
            <span>Payment Account</span>
            <strong>TeleBirr ({order.customer.phone})</strong>
          </div>
          <div className="receipt-items">
            {order.items.map((i) => (
              <div key={i.id} className="receipt-item-row">
                <span>{i.name} (×{i.quantity})</span>
                <span>{i.price * i.quantity} ETB</span>
              </div>
            ))}
          </div>
          <div className="receipt-divider" />
          <div className="receipt-row total">
            <span>Total Debited</span>
            <span className="receipt-amount">{order.total} ETB</span>
          </div>
        </div>

        <button type="button" className="btn-modal-action" onClick={onClose}>
          Close & Return to Menu
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [dishList, setDishList] = useState(() =>
    initialDishes.map((d) => ({ ...d, isFinished: false }))
  );
  const [cart, setCart] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleToggleFinished = (id) => {
    setDishList((prev) =>
      prev.map((dish) =>
        dish.id === id ? { ...dish, isFinished: !dish.isFinished } : dish
      )
    );
  };

  const handleDeleteDish = (id) => {
    if (cart[id]) {
      setCart((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
    setDishList((prev) => prev.filter((dish) => dish.id !== id));
  };

  const handleAddToCart = (dish) => {
    if (dish.isFinished) return;
    setCart((prev) => ({
      ...prev,
      [dish.id]: {
        ...dish,
        quantity: (prev[dish.id]?.quantity || 0) + 1,
      },
    }));
  };

  const handleUpdateQty = (id, delta) => {
    setCart((prev) => {
      const current = prev[id];
      if (!current) return prev;
      const nextQty = current.quantity + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: { ...current, quantity: nextQty } };
    });
  };
  const handleClearCart = () => setCart({});

  const total = Object.values(cart).reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

 const handleCheckout = (customerData) => {
  const orderData = {
    orderId: `ET-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    customer: customerData,
    items: Object.values(cart),
    total,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
  setConfirmedOrder(orderData);
  setCart({});
};

  return (
    <div className="landscape-workspace">
      <header className="workspace-header">
        <div className="brand-lockup">
          <span className="brand-logo-mark">A·E</span>
          <div>
            <h1 className="brand-name">ADDIS EATS</h1>
            <span className="brand-tag">Gastronomy & Fast Delivery</span>
          </div>
        </div>
        <div className="header-status">
          <span className="status-indicator" /> TeleBirr Gateway Online
        </div>
      </header>

      <main className="workspace-grid-layout">
        <Menu
          dishList={dishList}
          cart={cart}
          onAddToCart={handleAddToCart}
          onToggleFinished={handleToggleFinished}
          onDeleteDish={handleDeleteDish}
        />

        <CartPanel
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onClearCart={handleClearCart}
          total={total}
          onCheckout={handleCheckout}
        />
      </main>

      <ConfirmationModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
      />
    </div>
  );
}