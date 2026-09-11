import { useState, useEffect, memo } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Modal from "./components/ui/Modal";
import AddisEatsCheckout from "./checkout/AddisEatsCheckout";
import Receipt from "./checkout/Receipt";
import "./App.css";

// ─── Skeleton components ──────────────────────────────────────────────────────

function DishCardSkeleton() {
  return (
    <div className="dish-card dish-card--skeleton" aria-hidden="true">
      <div className="skeleton-block skeleton-block--img" />
      <div className="dish-info">
        <div className="skeleton-block skeleton-block--title" />
        <div className="skeleton-block skeleton-block--price" />
      </div>
      <div className="dish-actions">
        <div className="skeleton-block skeleton-block--btn" />
        <div className="skeleton-block skeleton-block--btn" />
      </div>
    </div>
  );
}

function MenuSkeleton() {
  return (
    <div className="menu-container" role="status" aria-label="Loading menu">
      <div className="menu-header">
        <div className="skeleton-block skeleton-block--heading" />
      </div>
      <div className="dish-grid">
        {[1, 2, 3].map((n) => <DishCardSkeleton key={n} />)}
      </div>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="checkout-card" role="status" aria-label="Loading checkout">
      <div className="skeleton-block skeleton-block--heading" style={{ marginBottom: "1.5rem" }} />
      {[1, 2, 3].map((n) => (
        <div key={n} className="form-group">
          <div className="skeleton-block skeleton-block--label" />
          <div className="skeleton-block skeleton-block--input" />
        </div>
      ))}
      <div className="skeleton-block skeleton-block--btn-full" />
    </div>
  );
}

function ReceiptSkeleton() {
  return (
    <div className="checkout-card" role="status" aria-label="Loading receipt">
      <div className="skeleton-block skeleton-block--heading" style={{ marginBottom: "1rem" }} />
      <div className="skeleton-block skeleton-block--label" />
      <div className="skeleton-block skeleton-block--btn-full" style={{ marginTop: "1.5rem" }} />
    </div>
  );
}

// ─── Skeleton wrapper hook ─────────────────────────────────────────────────
// Simulates an async load: shows skeleton for `delay` ms, then renders content.
function useSimulatedLoad(delay = 600) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return ready;
}

// ─── Error fallbacks ──────────────────────────────────────────────────────────

function MenuFallback({ error, onRetry, resetErrorBoundary }) {
  const handleRetry = onRetry || resetErrorBoundary;
  return (
    <section className="region-fallback menu-fallback" role="alert">
      <span className="fallback-icon">⚠️</span>
      <h3>Menu Unavailable</h3>
      <p>{error?.message || "Failed to load dishes."}</p>
      <button type="button" onClick={handleRetry} className="retry-btn">
        Reload Dishes
      </button>
    </section>
  );
}

function CartFallback({ error, onRetry, resetErrorBoundary }) {
  const handleRetry = onRetry || resetErrorBoundary;
  return (
    <aside className="region-fallback cart-fallback" role="alert">
      <span className="fallback-icon">⚠️</span>
      <h3>Cart Unavailable</h3>
      <p>{error?.message || "Could not sync cart."}</p>
      <button type="button" onClick={handleRetry} className="retry-btn">
        Reset Cart
      </button>
    </aside>
  );
}

// ─── Crash tester (ErrorBoundary demo) ───────────────────────────────────────

function BrokenDishTester({ shouldCrash }) {
  if (shouldCrash) throw new Error("Deliberate Menu Crash: Inventory parser failed!");
  return null;
}

// ─── DishCard ─────────────────────────────────────────────────────────────────

const DishCard = memo(function DishCard({ dish, onOpenModal, onAddToCart }) {
  return (
    <article className="dish-card">
      <div className="dish-info">
        <h4>{dish.name}</h4>
        <p className="price">{dish.price} ETB</p>
      </div>
      <div className="dish-actions">
        <button type="button" onClick={() => onOpenModal(dish)} className="btn-secondary">
          Details
        </button>
        <button type="button" onClick={() => onAddToCart(dish)} className="btn-primary">
          Add
        </button>
      </div>
    </article>
  );
});

// ─── Menu ─────────────────────────────────────────────────────────────────────

function Menu({ onAddToCart }) {
  const ready = useSimulatedLoad(700);
  const [shouldCrash, setShouldCrash] = useState(false);
  const [activeModalDish, setActiveModalDish] = useState(null);

  const dishes = [
    { id: "d1", name: "Doro Wat",       price: 320, description: "Slow-cooked spicy chicken stew with boiled egg and injera." },
    { id: "d2", name: "Shiro Tegabino", price: 180, description: "Simmering chickpea stew prepared in a clay pot." },
    { id: "d3", name: "Tibs (Beef)",    price: 350, description: "Sautéed beef slices seasoned with rosemary, awaze, and peppers." },
  ];

  if (!ready) return <MenuSkeleton />;

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h3>Today's Specials</h3>
        <button
          type="button"
          onClick={() => setShouldCrash(true)}
          className="crash-tester-btn"
        >
          💥 Test Error Boundary
        </button>
      </div>

      <BrokenDishTester shouldCrash={shouldCrash} />

      <div className="dish-grid">
        {dishes.map((dish) => (
          <DishCard
            key={dish.id}
            dish={dish}
            onOpenModal={setActiveModalDish}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>

      <Modal
        isOpen={Boolean(activeModalDish)}
        onClose={() => setActiveModalDish(null)}
        title={activeModalDish?.name || "Dish Details"}
      >
        <p>{activeModalDish?.description}</p>
        <p style={{ marginTop: "1rem" }}>
          Price: <strong>{activeModalDish?.price} ETB</strong>
        </p>
        <button
          type="button"
          className="submit-btn"
          style={{ marginTop: "1.5rem" }}
          onClick={() => {
            onAddToCart(activeModalDish);
            setActiveModalDish(null);
          }}
        >
          Add to Tray ({activeModalDish?.price} ETB)
        </button>
      </Modal>
    </div>
  );
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

function Cart({ items, onClear }) {
  const total = items.reduce((acc, curr) => acc + curr.price, 0);

  return (
    <aside className="cart-sidebar" aria-label="Order Tray">
      <h3>Your Tray</h3>
      {items.length === 0 ? (
        <p className="empty-cart-msg">Your tray is empty.</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item, idx) => (
              <li key={`${item.id}-${idx}`}>
                <span>{item.name}</span>
                <strong>{item.price} ETB</strong>
              </li>
            ))}
          </ul>
          <div className="cart-footer">
            <p className="cart-total">
              Total: <strong>{total} ETB</strong>
            </p>
            <div className="cart-actions">
              <Link
                to="/checkout"
                state={{ total, items }}
                className="btn-primary checkout-link"
              >
                Checkout
              </Link>
              <button type="button" onClick={onClear} className="btn-secondary">
                Clear
              </button>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}

// ─── Checkout wrapper with skeleton ──────────────────────────────────────────

function CheckoutWithSkeleton() {
  const ready = useSimulatedLoad(500);
  if (!ready) return <CheckoutSkeleton />;
  return <AddisEatsCheckout />;
}

// ─── Receipt wrapper with skeleton ───────────────────────────────────────────

function ReceiptWithSkeleton() {
  const ready = useSimulatedLoad(400);
  if (!ready) return <ReceiptSkeleton />;
  return <Receipt />;
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [cartItems, setCartItems] = useState([]);

  const handleAddToCart = (dish) => {
    setCartItems((prev) => [...prev, dish]);
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="main-navbar">
          <Link to="/" className="brand-logo">
            The <span className="brand-accent">Addis Eats</span>
          </Link>
          <nav className="main-nav">
            <Link to="/">Menu</Link>
            <Link to="/checkout" className="nav-checkout-link">
              Checkout
              {cartItems.length > 0 && (
                <span className="nav-cart-badge">{cartItems.length}</span>
              )}
            </Link>
          </nav>
        </header>

        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                <div className="ordering-layout">
                  <ErrorBoundary region="Menu" fallback={<MenuFallback />}>
                    <Menu onAddToCart={handleAddToCart} />
                  </ErrorBoundary>

                  <ErrorBoundary region="Cart" fallback={<CartFallback />}>
                    <Cart items={cartItems} onClear={() => setCartItems([])} />
                  </ErrorBoundary>
                </div>
              }
            />

            <Route
              path="/checkout"
              element={
                <ErrorBoundary region="Checkout">
                  <CheckoutWithSkeleton />
                </ErrorBoundary>
              }
            />

            <Route
              path="/receipt"
              element={
                <ErrorBoundary region="Receipt">
                  <ReceiptWithSkeleton />
                </ErrorBoundary>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}