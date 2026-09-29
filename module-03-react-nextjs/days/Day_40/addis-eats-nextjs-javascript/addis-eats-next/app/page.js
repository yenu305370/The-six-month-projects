"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { getDishes } from "../lib/data";
import DishCard from "./components/DishCard";
import DishPreview from "./components/DishPreview";
import ServicePerks from "./components/ServicePerks";

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const allDishes = useMemo(() => getDishes() || [], []);

  const specials = useMemo(
    () => allDishes.filter((dish) => dish.isSpecial),
    [allDishes]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allDishes.filter(
      (dish) =>
        dish.name.toLowerCase().includes(q) ||
        dish.description.toLowerCase().includes(q) ||
        dish.category.toLowerCase().includes(q)
    );
  }, [allDishes, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <main className="container">
      {/* Announcement Banner */}
      <section className="promo-banner">
        <div className="promo-tag">FAST DELIVERY</div>
        <p className="promo-text">
          Hot &amp; fresh delivery across Bole, Kazanchis, Old Airport, and Sarbet within 45 minutes!
        </p>
        <Link href="/menu" className="promo-btn">
          View Menu
        </Link>
      </section>

      {/* Hero Section with Interactive Search */}
      <section className="hero-section">
        <span className="hero-tagline">Authentic Ethiopian Cuisine</span>
        <h1 className="hero-title">Experience the Rich Flavors of Addis</h1>
        <p className="hero-description">
          Slow-simmered wots, sizzling skillet tibs, and colorful beyaynetu feasts.
          Order for doorstep delivery across Addis Ababa or pick up steaming hot.
        </p>

        {/* Live Search Bar */}
        <div className="search-bar-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search Doro Wot, Tibs, Shiro, Kitfo, Breakfast..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search dishes"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="hero-actions" style={{ marginTop: "1.75rem" }}>
          <Link href="/menu" className="btn btn-primary">
            Explore All 21 Dishes &rarr;
          </Link>
          <Link href="/cart" className="btn btn-outline">
            View Order Cart
          </Link>
        </div>
      </section>

      {/* Display Search Results OR Default Specials */}
      {isSearching ? (
        <section className="search-results-section">
          <div className="section-header">
            <h2 style={{ fontSize: "1.8rem", marginBottom: "0.25rem" }}>
              Search Results ({searchResults.length})
            </h2>
            <p style={{ color: "var(--text-muted)" }}>
              Matching dishes for &ldquo;{searchQuery}&rdquo;
            </p>
          </div>

          {searchResults.length > 0 ? (
            <div className="dish-grid">
              {searchResults.map((dish) => (
                <DishCard key={dish.id} dish={dish} />
              ))}
            </div>
          ) : (
            <div className="empty-notice">
              <h3>No dishes found</h3>
              <p style={{ color: "var(--text-muted)", margin: "0.5rem 0 1rem" }}>
                We could not find any item matching &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSearchQuery("")}
              >
                Clear Search
              </button>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Today's Chef Specials */}
          <section className="specials-section">
            <div className="section-header">
              <h2 style={{ fontSize: "1.8rem", marginBottom: "0.25rem" }}>
                Today&apos;s Specials
              </h2>
              <p style={{ color: "var(--text-muted)" }}>
                Signature dishes prepared fresh daily by our head chefs.
              </p>
            </div>
            <div className="dish-grid">
              {specials.map((dish) => (
                <DishCard key={dish.id} dish={dish} />
              ))}
            </div>
          </section>

          {/* Featured Highlight */}
          {specials.length > 0 && <DishPreview dish={specials[0]} />}

          {/* Delivery & Ordering Perks */}
          <ServicePerks />
        </>
      )}
    </main>
  );
}