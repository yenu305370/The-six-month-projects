"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/cart", label: "Cart" },
];

// Re-read localStorage when another tab changes it, or when our app fires this event
const CHANGE_EVENT = "addis-storage-change";

function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getTheme() {
  return localStorage.getItem("addis_theme") || "light";
}

function getCartCount() {
  try {
    const cart = JSON.parse(localStorage.getItem("addis_cart") || "[]");
    return cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  } catch {
    return 0;
  }
}

export default function Navbar() {
  const pathname = usePathname();

  // The last argument is the value used on the server
  const theme = useSyncExternalStore(subscribe, getTheme, () => "light");
  const cartCount = useSyncExternalStore(subscribe, getCartCount, () => 0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    localStorage.setItem("addis_theme", next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  const isLight = theme === "light";
  const themeTitle = `Switch to ${isLight ? "Dark" : "Light"} Mode`;
  const themeIcon = isLight ? "🌙" : "🌞";

  return (
    <nav className="navbar">
      <Link href="/" className="logo">Addis Eats</Link>

      <div className="nav-links">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={pathname === link.href ? "active" : ""}
          >
            {link.label}
            {link.label === "Cart" && cartCount > 0 && (
              <span className="cart-badge">{cartCount}</span>
            )}
          </Link>
        ))}
        <Link href="/staff">Staff Portal</Link>

        <button type="button" onClick={toggleTheme} title={themeTitle}>
          {themeIcon}
        </button>
      </div>
    </nav>
  );
}