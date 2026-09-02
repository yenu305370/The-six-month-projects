const CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Starters", value: "starters" },
  { label: "Mains", value: "mains" },
  { label: "Desserts", value: "desserts" },
  { label: "Drinks", value: "drinks" },
];

export default function CategoryFilter({ selectedCategory, onSelectCategory }) {
  return (
    <div className="category-group" role="group" aria-label="Filter dishes by category">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.value}
          type="button"
          className={`category-btn ${selectedCategory === cat.value ? "active" : ""}`}
          onClick={() => onSelectCategory(cat.value)}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}