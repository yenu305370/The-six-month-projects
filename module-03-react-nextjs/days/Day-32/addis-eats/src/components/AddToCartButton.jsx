import { useCartStore } from "../store/useCartStore";

export default function AddToCartButton({ dish }) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => addItem(dish)}
    >
      Add to Order
    </button>
  );
}