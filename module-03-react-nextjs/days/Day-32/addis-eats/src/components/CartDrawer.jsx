import { useCartStore } from "../store/useCartStore";

export default function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);

  if (items.length === 0) {
    return (
      <div className="cart-drawer">
        <h3 className="section-heading">Your Order</h3>
        <p style={{ color: "#64748b" }}>Your cart is empty. Pick a dish from the menu!</p>
      </div>
    );
  }

  const total = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  return (
    <div className="cart-drawer">
      <h3 className="section-heading">Your Order</h3>
      <ul className="cart-list">
        {items.map((item, index) => (
          <li key={`${item.id}-${index}`} className="cart-item">
            <div>
              <strong>{item.name}</strong>
              <div style={{ fontSize: "0.9rem", color: "#ea580c" }}>
                {item.price} ETB
              </div>
            </div>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => remove(item.id)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div className="cart-summary">
        <strong>Total: {total.toLocaleString()} ETB</strong>
        <button type="button" className="btn" onClick={clear}>
          Clear Order
        </button>
      </div>
    </div>
  );
}