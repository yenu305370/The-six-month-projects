import { MenuItem } from "./MenuItem";

export function MenuList({ items, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="state-panel loading">
        <div className="spinner" />
        <p>Fetching menu items...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel error">
        <p>⚠️ Unable to fetch menu: {error}</p>
        {onRetry && (
          <button className="retry-btn" onClick={onRetry}>
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="state-panel empty">
        <p>No dishes found for this category.</p>
      </div>
    );
  }

  return (
    <div className="menu-grid">
      {items.map((dish) => (
        <MenuItem key={dish.id} dish={dish} />
      ))}
    </div>
  );
}