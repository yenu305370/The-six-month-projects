import "./index.css";
import { useState, useMemo } from "react";
import { Header } from "./components/Header";
import { CategoryFilter } from "./components/CategoryFilter";
import { MenuList } from "./components/MenuList";
import { CheckoutPanel } from "./components/CheckoutPanel";
import { useFetch } from "./hooks/useFetch";

export default function App() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isCartOpen, setIsCartOpen] = useState(false);

  const fetchUrl = useMemo(() => {
    return activeCategory === "All"
      ? "/dishes.json"
      : `/dishes.json?category=${encodeURIComponent(activeCategory)}`;
  }, [activeCategory]);

  const { data, loading, error } = useFetch(fetchUrl);

  const filteredDishes = useMemo(() => {
    if (!data) return [];
    if (activeCategory === "All") return data;
    return data.filter((item) => item.category === activeCategory);
  }, [data, activeCategory]);

  return (
    <div className="app-shell">
      <Header onToggleCart={() => setIsCartOpen((prev) => !prev)} />
      <main className="main-content">
        <CategoryFilter
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />
        <MenuList
          items={filteredDishes}
          loading={loading}
          error={error}
        />
      </main>
      <CheckoutPanel
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </div>
  );
}