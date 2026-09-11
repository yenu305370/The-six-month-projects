import { useCartStore } from "../store/cartStore";

export default function DishCard({ dish }) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <div style={{ border: "1px solid #ddd", padding: "1rem", borderRadius: "8px" }}>
      <h3>{dish.name}</h3>
      <p>{dish.description}</p>
      <p><strong>ETB {dish.price}</strong></p>
      <button onClick={() => addItem(dish)}>Add to Cart</button>
    </div>
  );
}