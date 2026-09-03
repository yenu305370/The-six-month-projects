import { useCallback } from "react";

const CATEGORIES = ["All", "Fasting", "Meat", "Drinks"];

export function CategoryFilter({ activeCategory, onSelectCategory }) {
  const handleClick = useCallback(
    (category) => {
      onSelectCategory(category);
    },
    [onSelectCategory]
  );

  return (
    <div className="category-filter" role="tablist">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          role="tab"
          aria-selected={activeCategory === cat}
          className={`filter-btn ${activeCategory === cat ? "active" : ""}`}
          onClick={() => handleClick(cat)}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}