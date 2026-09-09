import { CartBadge } from "./CartBadge";

export function Navbar({ onOpenCheckout }) {
  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="brand">
          <div className="brand-logo">AE</div>
          <div>
            <h1 className="brand-title">Addis Eats</h1>
            <p className="brand-subtitle">Authentic Taste of Addis</p>
          </div>
        </div>
        <CartBadge onOpenCheckout={onOpenCheckout} />
      </div>
    </header>
  );
}

export default Navbar;