import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import MenuPage from "./components/MenuPage";
import CartPage from "./components/CartPage";
import AddisEatsCheckout from "./checkout/AddisEatsCheckout";
import Receipt from "./checkout/Receipt";
import "./App.css";

// ─── Page-level fallback ──────────────────────────────────────────────────────
function PageFallback({ error, resetErrorBoundary }) {
  return (
    <div className="region-fallback" role="alert">
      <span className="fallback-icon">⚠️</span>
      <h3>Something went wrong</h3>
      <p>{error?.message || "This page failed to load."}</p>
      <button type="button" onClick={resetErrorBoundary} className="retry-btn">
        Try Again
      </button>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route
                path="/"
                element={
                  <ErrorBoundary region="Menu" fallback={<PageFallback />}>
                    <MenuPage />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/cart"
                element={
                  <ErrorBoundary region="Cart" fallback={<PageFallback />}>
                    <CartPage />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/checkout"
                element={
                  <ErrorBoundary region="Checkout" fallback={<PageFallback />}>
                    <AddisEatsCheckout />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/receipt"
                element={
                  <ErrorBoundary region="Receipt" fallback={<PageFallback />}>
                    <Receipt />
                  </ErrorBoundary>
                }
              />
            </Routes>
          </main>
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}
