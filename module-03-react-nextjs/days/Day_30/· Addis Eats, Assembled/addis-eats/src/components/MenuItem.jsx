import { memo } from "react";
import { useCart } from "../context/CartContext";

export const MenuItem = memo(function MenuItem({ dish }) {
  const { dispatch } = useCart();

  const handleAdd = () => {
    dispatch({ type: "add", dish });
  };

  return (
    <article className="menu-card">
      <div className="dish-info">
        <h3>{dish.name}</h3>
        <p className="dish-desc">{dish.description}</p>
        <span className="dish-price">{dish.price.toLocaleString()} ETB</span>
      </div>
      <button className="add-btn" onClick={handleAdd}>
        Add to Order
      </button>
    </article>
  );
});