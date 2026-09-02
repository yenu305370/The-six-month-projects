import { useState } from "react";
import CategoryBar from "./CategoryBar";
import DishList from "./DishList";

export default function Menu({
  dishList,
  cart,
  onAddToCart,
  onToggleFinished,
  onDeleteDish,
}) {
  const [category, setCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const categories = ["All", "Fasting", "Non-Fasting", "Grill", "Drinks"];

  const filteredDishes = dishList.filter((dish) => {
    const matchesCategory = category === "All" || dish.category === category;
    const matchesSearch =
      dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="catalog-section">
      <CategoryBar
        categories={categories}
        selectedCat={category}
        onSelectCat={setCategory}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />
      <DishList
        dishes={filteredDishes}
        cart={cart}
        onAddToCart={onAddToCart}
        onToggleFinished={onToggleFinished}
        onDeleteDish={onDeleteDish}
      />
    </section>
  );
}