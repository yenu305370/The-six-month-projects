import { useCartStore } from "../store/cartStore";
import { useAuth } from "../hooks/useAuth";

export default function CartPage() {
  const { user } = useAuth();

  // Narrow selectors: isolated to individual dependencies
  const items = useCartStore((state) => state.items);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Your Cart</h2>
      {user ? (
        <p>Order account: <strong>{user.name}</strong></p>
      ) : (
        <p><em>Tip: Log in to speed up checkout.</em></p>
      )}

      {items.length === 0 ? (
        <p>Your cart is empty. Add dishes from the menu!</p>
      ) : (
        <div>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {items.map((item, index) => (
              <li
                key={`${item.id}-${index}`}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  maxWidth: "400px",
                  padding: "0.5rem 0",
                  borderBottom: "1px solid #eee"
                }}
              >
                <span>{item.name} - ETB {item.price}</span>
                <button onClick={() => remove(item.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <h3>Total: ETB {total}</h3>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button onClick={clear}>Clear Cart</button>
            <button onClick={() => alert("Order submitted successfully!")}>
              Place Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}