import { useState } from "react";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import CartBadge from "./components/CartBadge";
import AddToCartButton from "./components/AddToCartButton";
import CartDrawer from "./components/CartDrawer";
import menuData from "./data/menu.json";
import "./App.css";

function RestaurantView() {
  const { theme, toggleTheme } = useTheme();
  const { user, login, logout } = useAuth();
  const [usernameInput, setUsernameInput] = useState("");

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    login(usernameInput || "Guest");
    setUsernameInput("");
  };

  return (
    <div className={`app-container ${theme}`}>
      <header className="app-header">
        <h1 className="brand-title">Addis Eats</h1>
        <div className="header-actions">
          <button type="button" className="btn" onClick={toggleTheme}>
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
          <CartBadge />

          {user ? (
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <span>Welcome, <strong>{user.name}</strong>!</span>
              <button type="button" className="btn" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <form onSubmit={handleLoginSubmit} style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                placeholder="Enter your name..."
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                style={{
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  outline: "none",
                }}
              />
              <button type="submit" className="btn btn-primary">
                Login
              </button>
            </form>
          )}
        </div>
      </header>

      <main className="main-content">
        <h2 className="section-heading">Traditional Specialties</h2>
        <div className="menu-grid">
          {menuData.map((dish) => (
            <div key={dish.id} className="dish-card">
              <div>
                {dish.category && (
                  <span
                    style={{
                      fontSize: "0.75rem",
                      textTransform: "uppercase",
                      fontWeight: "bold",
                      color: "#64748b",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {dish.category}
                  </span>
                )}
                <h3 className="dish-name">{dish.name}</h3>
                <p className="dish-desc">{dish.desc}</p>
                <p className="dish-price">{dish.price} ETB</p>
              </div>
              <AddToCartButton dish={dish} />
            </div>
          ))}
        </div>

        <CartDrawer />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RestaurantView />
      </AuthProvider>
    </ThemeProvider>
  );
}