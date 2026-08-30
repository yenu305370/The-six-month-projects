export default function CategoryBar({
  categories,
  selectedCat,
  onSelectCat,
  searchTerm,
  onSearchChange,
}) {
  return (
    <div className="controls-container">
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search dishes, stews, drinks..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="search-input"
        />
        {searchTerm && (
          <button
            type="button"
            className="btn-search-clear"
            onClick={() => onSearchChange("")}
          >
            ×
          </button>
        )}
      </div>

      <nav className="category-grid-bar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`nav-chip ${selectedCat === cat ? "active" : ""}`}
            onClick={() => onSelectCat(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>
    </div>
  );
}