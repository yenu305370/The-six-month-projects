import { useEffect, useRef, useState } from "react";
import CategoryFilter from "./CategoryFilter";
import DishList from "./DishList";

export default function Menu() {
  const [fullMenu, setFullMenu] = useState([]); // Keeps all dishes for pricing
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [onlySpicy, setOnlySpicy] = useState(false);
  const [order, setOrder] = useState({});

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    async function loadMenu() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/dishes.json", { signal });
        if (!res.ok) {
          throw new Error("Unable to reach the kitchen. Failed to load the menu data.");
        }

        const data = await res.json();
        setFullMenu(data); // Store master list

        const filtered =
          category === "all"
            ? data
            : data.filter((item) => item.category.toLowerCase() === category.toLowerCase());

        setDishes(filtered);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "An unexpected error occurred while fetching the menu.");
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMenu();

    return () => {
      controller.abort();
    };
  }, [category]);

  function handleAdd(id) {
    setOrder((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  }

  function handleRemove(id) {
    setOrder((prev) => {
      const updated = { ...prev };
      if (!updated[id] || updated[id] <= 1) {
        delete updated[id];
      } else {
        updated[id] -= 1;
      }
      return updated;
    });
  }

  function handleClearOrder() {
    setOrder({});
  }

  const displayedDishes = dishes.filter((dish) => {
    const matchesSearch =
      dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpicy = onlySpicy ? dish.spicy : true;
    return matchesSearch && matchesSpicy;
  });

  // Calculate totals from fullMenu (survives category switches)
  const totalItemsCount = Object.values(order).reduce((acc, count) => acc + count, 0);

  const totalCost = Object.entries(order).reduce((acc, [id, count]) => {
    const dish = fullMenu.find((d) => String(d.id) === String(id));
    return acc + (dish ? dish.price * count : 0);
  }, 0);

  return (
    <section className="menu-container">
      <header className="menu-header">
        <span className="brand-tagline">Signature Selection</span>
        <h1 className="menu-title">Culinary Heritage</h1>
        <p className="menu-subtitle">Traditional craft refined through modern gastronomy</p>

        <div className="controls-bar">
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <CategoryFilter selectedCategory={category} onSelectCategory={setCategory} />

          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={onlySpicy}
              onChange={(e) => setOnlySpicy(e.target.checked)}
            />
            <span>🌶️ Spicy only</span>
          </label>
        </div>
      </header>

      {/* Floating active order tray */}
      {totalItemsCount > 0 && (
        <aside className="order-tray">
          <div className="order-details">
            <span className="order-count">
              Selected: {totalItemsCount} dish{totalItemsCount > 1 ? "es" : ""}
            </span>
            <span className="order-total">
              Total: {Number(totalCost).toLocaleString()} ETB
            </span>
          </div>
          <div className="order-actions">
            <button type="button" className="btn-clear" onClick={handleClearOrder}>
              Reset
            </button>
            <button
              type="button"
              className="btn-checkout"
              onClick={() =>
                alert(
                  `Order confirmed!\nItems: ${totalItemsCount}\nTotal: ${Number(
                    totalCost
                  ).toLocaleString()} ETB`
                )
              }
            >
              Checkout
            </button>
          </div>
        </aside>
      )}

      {loading && (
        <div className="state-box loading-box">
          <div className="spinner" />
          <p className="state-message">Loading the menu...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box error-box">
          <p className="err-title">Failed to load</p>
          <p className="state-message">{error}</p>
          <button type="button" className="retry-btn" onClick={() => setCategory(category)}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <DishList
          dishes={displayedDishes}
          order={order}
          onAdd={handleAdd}
          onRemove={handleRemove}
        />
      )}
    </section>
  );
}