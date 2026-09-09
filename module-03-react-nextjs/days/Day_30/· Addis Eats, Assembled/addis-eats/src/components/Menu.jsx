import { useState, useCallback } from "react";
import { useFetch } from "../hooks/useFetch";
import { useCart } from "../context/CartProvider";

const CATEGORIES = [
  { id: "all", label: "All Dishes" },
  { id: "traditional", label: "Traditional Wat & Tibs" },
  { id: "vegetarian", label: "Vegetarian / Fasting" },
  { id: "fast-food", label: "Fast Food & Bites" },
  { id: "beverages", label: "Drinks & Coffee" },
];

export function Menu() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const fetchUrl = `/mockMenu.json?category=${selectedCategory}`;
  const { data: dishes, loading, error } = useFetch(fetchUrl);
  const { dispatch } = useCart();

  const handleAddToCart = useCallback(
    (dish) => {
      dispatch({ type: "add", dish });
    },
    [dispatch]
  );

  return (
    <main className="menu-container">
      {/* Category Filter Navigation */}
      <nav className="category-bar" aria-label="Menu categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`category-pill ${
              selectedCategory === cat.id ? "active" : ""
            }`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </nav>

      {/* State 1: Loading State */}
      {loading && (
        <output className="state-box loading-box">
          <span className="spinner" aria-hidden="true"></span>
          <span>Fetching authentic dishes...</span>
        </output>
      )}

      {/* State 2: Error State */}
      {error && !loading && (
        <div className="state-box error-box" role="alert">
          <div className="error-icon">⚠️</div>
          <h3>Failed to load dishes</h3>
          <p>{error}</p>
        </div>
      )}

      {/* State 3: Data Loaded State */}
      {!loading && !error && dishes && (
        <div className="dish-grid">
          {dishes.length === 0 ? (
            <div className="state-box">
              <p>No dishes found in this category.</p>
            </div>
          ) : (
            dishes.map((dish) => (
              <article key={dish.id} className="dish-card">
                <div className="dish-header">
                  <div>
                    <h3 className="dish-title">{dish.name}</h3>
                    <span className="dish-tag">{dish.category}</span>
                  </div>
                  <span className="dish-price">{dish.price} ETB</span>
                </div>
                <p className="dish-description">{dish.description}</p>
                <div className="dish-footer">
                  {dish.popular && (
                    <span className="dish-badge">Customer Favorite</span>
                  )}
                  <button
                    type="button"
                    className="add-to-cart-btn"
                    onClick={() => handleAddToCart(dish)}
                  >
                    + Add to Tray
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </main>
  );
}

export default Menu;