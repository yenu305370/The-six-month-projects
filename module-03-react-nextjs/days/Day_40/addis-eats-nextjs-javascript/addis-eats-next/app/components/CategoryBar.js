"use client";

export default function CategoryFilter({
  categories = [],
  activeCategory,
  onCategoryChange,
}) {
  if (!Array.isArray(categories)) {
    return null;
  }

  return (
    <div
      className="category-bar"
      role="tablist"
      aria-label="Menu categories"
    >
      {categories.map((category) => {
        const isActive =
          category === activeCategory;

        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`category-button ${
              isActive ? "active" : ""
            }`}
            onClick={() =>
              onCategoryChange(category)
            }
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}