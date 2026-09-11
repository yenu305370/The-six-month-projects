import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import CartBadge from "./CartBadge";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "1rem 2rem",
      borderBottom: "1px solid #ccc"
    }}>
      <h2>Addis Eats</h2>
      <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        <CartBadge />
        <button onClick={toggleTheme}>
          {theme === "light" ? "🌙 Dark" : "☀️ Light"}
        </button>
        {user ? (
          <div>
            <span>Welcome, {user.name}! </span>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}