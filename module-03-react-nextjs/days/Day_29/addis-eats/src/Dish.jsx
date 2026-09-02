export default function Dish({ id, name, category, price, description, spicy, count = 0, onAdd, onRemove }) {
  return (
    <article className="dish-card">
      <div className="dish-header">
        <h3 className="dish-title">{name}</h3>
        <span className="dish-price">{price} ETB</span>
      </div>

      <div className="dish-meta">
        <span className="badge category-badge">{category}</span>
        {spicy && <span className="badge spicy-badge">Spicy</span>}
      </div>

      <p className="dish-desc">{description}</p>

      <div className="dish-actions">
        {count === 0 ? (
          <button type="button" className="btn-add" onClick={() => onAdd(id)}>
            Add to Order
          </button>
        ) : (
          <div className="counter-controls">
            <button type="button" className="btn-counter" onClick={() => onRemove(id)}>
              −
            </button>
            <span className="counter-value">{count}</span>
            <button type="button" className="btn-counter" onClick={() => onAdd(id)}>
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}