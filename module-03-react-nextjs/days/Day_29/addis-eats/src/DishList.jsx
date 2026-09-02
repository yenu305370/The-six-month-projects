import Dish from "./Dish";

export default function DishList({ dishes, order, onAdd, onRemove }) {
  if (dishes.length === 0) {
    return (
      <div className="state-box empty-box">
        <p className="state-message">No dishes found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="dish-grid">
      {dishes.map((dish) => (
        <Dish
          key={dish.id}
          {...dish}
          count={order[dish.id] || 0}
          onAdd={onAdd}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}