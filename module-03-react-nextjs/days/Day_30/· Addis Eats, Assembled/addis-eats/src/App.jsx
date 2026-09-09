import { useState } from "react";
import { CartProvider } from "./context/CartProvider";
import { Navbar } from "./components/Navbar";
import { Menu } from "./components/Menu";
import { CheckoutModal } from "./components/CheckoutModal";
import "./App.css";

export default function App() {
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <CartProvider>
      <div className="app-shell">
        <Navbar onOpenCheckout={() => setCheckoutOpen(true)} />
        <section className="hero-banner">
          <div className="hero-content">
            <h2>Taste the Heart of Addis Ababa</h2>
            <p>
              Freshly prepared traditional delights, fasting platters, and
              beverages delivered straight to your table.
            </p>
          </div>
        </section>
        <Menu />
        <CheckoutModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
        />
      </div>
    </CartProvider>
  );
}