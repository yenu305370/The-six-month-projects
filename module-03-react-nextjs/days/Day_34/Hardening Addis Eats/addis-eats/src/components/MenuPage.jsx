import { useState, useMemo, memo, useCallback } from "react";
import { useCart } from "../context/CartContext";
import { MENU, CATEGORIES } from "../data/menu";
import Modal from "./ui/Modal";

// ─── Skeletons ────────────────────────────────────────────────────────────────
function DishCardSkeleton() {
  return (
    <div className="dish-card dish-card--skeleton" aria-hidden="true">
      <div className="skeleton-block skeleton-block--img" />
      <div className="dish-card-body">
        <div className="skeleton-block skeleton-block--title" />
        <div className="skeleton-block skeleton-block--price" />
        <div className="dish-card-actions">
          <div className="skeleton-block skeleton-block--btn" />
          <div className="skeleton-block skeleton-block--btn" />
        </div>
      </div>
    </div>
  );
}

function MenuSkeleton() {
  return (
    <div className="dish-grid" role="status" aria-label="Loading menu">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <DishCardSkeleton key={n} />
      ))}
    </div>
  );
}

// ─── DishCard ─────────────────────────────────────────────────────────────────
const DishCard = memo(function DishCard({ dish, onDetails }) {
  const { addToCart, items } = useCart();
  const inCart = items.find((i) => i.id === dish.id);

  return (
    <article className="dish-card">
      <div className="dish-card-img-wrap">
        <img
          src={dish.image}
          alt={dish.name}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `https://placehold.co/400x280?text=${encodeURIComponent(dish.name)}`;
          }}
        />
        {inCart && (
          <span className="dish-card-in-cart-badge">
            {inCart.quantity} in tray
          </span>
        )}
      </div>
      <div className="dish-card-body">
        <div className="dish-card-meta">
          <h4 className="dish-card-name">{dish.name}</h4>
          <span className="dish-card-price">{dish.price} ETB</span>
        </div>
        <p className="dish-card-desc">{dish.description}</p>
        <div className="dish-card-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onDetails(dish)}
          >
            Details
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => addToCart(dish)}
          >
            {inCart ? "Add More" : "Add to Tray"}
          </button>
        </div>
      </div>
    </article>
  );
});

// ─── MenuPage ─────────────────────────────────────────────────────────────────
export default function MenuPage() {
  const [loading] = useState(false); // would be true during real fetch
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [modalDish, setModalDish] = useState(null);
  const { addToCart } = useCart();

  const handleDetails = useCallback((dish) => setModalDish(dish), []);
  const handleCloseModal = useCallback(() => setModalDish(null), []);

  const filtered = useMemo(() => {
    return MENU.filter((dish) => {
      const matchCat =
        activeCategory === "all" || dish.category === activeCategory;
      const matchSearch =
        dish.name.toLowerCase().includes(search.toLowerCase()) ||
        dish.description.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [activeCategory, search]);

  return (
    <div className="menu-page">
      {/* Search */}
      <div className="menu-search-wrap">
        <div className="menu-search-box">
          <svg
            className="menu-search-icon"
            viewBox="0 0 24 24" width="16" height="16" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className="menu-search-input"
            placeholder="Search dishes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search dishes"
          />
          {search && (
            <button
              type="button"
              className="menu-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Category chips */}
      <div className="category-bar" role="tablist" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`category-chip${activeCategory === cat.id ? " category-chip--active" : ""}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Results count */}
      {!loading && (
        <p className="menu-results-count">
          {filtered.length === 0
            ? "No dishes match your search."
            : `${filtered.length} dish${filtered.length !== 1 ? "es" : ""}`}
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <MenuSkeleton />
      ) : filtered.length === 0 ? (
        <div className="menu-empty">
          <span>🍽️</span>
          <p>No dishes found. Try a different category or search term.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => { setSearch(""); setActiveCategory("all"); }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="dish-grid">
          {filtered.map((dish) => (
            <DishCard key={dish.id} dish={dish} onDetails={handleDetails} />
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(modalDish)}
        onClose={handleCloseModal}
        title={modalDish?.name ?? ""}
      >
        {modalDish && (
          <div className="dish-modal-body">
            <img
              src={modalDish.image}
              alt={modalDish.name}
              className="dish-modal-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://placehold.co/500x300?text=${encodeURIComponent(modalDish.name)}`;
              }}
            />
            <p className="dish-modal-desc">{modalDish.description}</p>
            <div className="dish-modal-ingredients">
              <h4>Ingredients</h4>
              <ul>
                {modalDish.ingredients.map((ing) => (
                  <li key={ing}>{ing}</li>
                ))}
              </ul>
            </div>
            <div className="dish-modal-footer">
              <span className="dish-modal-price">{modalDish.price} ETB</span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  addToCart(modalDish);
                  handleCloseModal();
                }}
              >
                Add to Tray
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
