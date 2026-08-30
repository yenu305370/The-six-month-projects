export default function Dish({ dish, cartQty, onAddToCart, onToggleFinished, onDeleteDish }) {
  const isFinished = dish.isFinished;

  return (
    <article className={`dish-card ${isFinished ? "dish-finished" : ""}`}>
      <div className="dish-header">
        <span className="dish-category-tag">{dish.category}</span>
        
        <div className="dish-actions-cluster">
          <label className="status-toggle" title="Toggle item availability">
            <span className="status-text">{isFinished ? "Finished" : "Available"}</span>
            <input
              type="checkbox"
              checked={!isFinished}
              onChange={() => onToggleFinished(dish.id)}
            />
            <span className="slider round"></span>
          </label>

          <button
            type="button"
            className={`btn-delete ${isFinished ? "btn-delete-highlight" : ""}`}
            onClick={() => onDeleteDish(dish.id)}
            title="Delete this dish"
          >
            🗑
          </button>
        </div>
      </div>

      <div className="dish-body">
        <h3 className="dish-title">
          {dish.name}
          {cartQty > 0 && <span className="dish-qty-badge">×{cartQty}</span>}
        </h3>
        <p className="dish-description">{dish.description}</p>
      </div>

      <div className="dish-footer">
        <span className="dish-price">
          {dish.price} <small>ETB</small>
        </span>
        <button
          type="button"
          className="btn-select"
          disabled={isFinished}
          onClick={() => onAddToCart(dish)}
        >
          {isFinished ? "Sold Out" : "+ Add"}
        </button>
      </div>
    </article>
  );
}