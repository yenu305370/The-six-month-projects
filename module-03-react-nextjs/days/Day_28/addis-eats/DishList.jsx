import Dish from "./Dish";

export default function DishList({
  dishes,
  cart,
  onAddToCart,
  onToggleFinished,
  onDeleteDish,
}) {
  if (dishes.length === 0) {
    return (
      <div className="empty-catalog">
        <p>No dishes match your search or category selection.</p>
      </div>
    );
  }

  return (
    <div className="dish-grid">
      {dishes.map((dish) => (
        <Dish
          key={dish.id}
          dish={dish}
          cartQty={cart[dish.id]?.quantity || 0}
          onAddToCart={onAddToCart}
          onToggleFinished={onToggleFinished}
          onDeleteDish={onDeleteDish}
        />
      ))}
    </div>
  );
}