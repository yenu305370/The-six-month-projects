"use client";

import { useState } from "react";
import { MENU_ITEMS, CATEGORIES } from "../../lib/data";
import DishCard from "../../components/DishCard";
import CategoryFilter from "../../components/CategoryBar";

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredItems =
    selectedCategory === "All"
      ? MENU_ITEMS
      : MENU_ITEMS.filter(
          (item) =>
            item.category.toLowerCase() === selectedCategory.toLowerCase()
        );

  return (
    <main className="menu-container">
      <header className="menu-header">
        <h1>Our Menu</h1>
        <p>Select a category to explore our dishes.</p>
      </header>

      <CategoryFilter
        categories={CATEGORIES}
        activeCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <section className="dish-grid">
        {filteredItems.map((dish) => (
          <DishCard key={dish.id} dish={dish} />
        ))}
      </section>
    </main>
  );
}