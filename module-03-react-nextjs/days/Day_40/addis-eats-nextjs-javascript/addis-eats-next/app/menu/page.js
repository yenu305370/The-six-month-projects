"use client";

import { useState } from "react";
import { MENU_ITEMS, CATEGORIES } from "@/lib/data";
import DishCard from "@/components/DishCard";
import CategoryFilter from "@/components/CategoryFilter";

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredDishes =
    selectedCategory.toLowerCase() === "all"
      ? MENU_ITEMS
      : MENU_ITEMS.filter(
          (dish) =>
            dish.category.toLowerCase() === selectedCategory.toLowerCase()
        );

  return (
    <div className="menu-container">
      <div className="section-header">
        <div>
          <h1 className="section-title">Explore Addis Menu</h1>
          <p className="section-desc">
            Authentic stews, sizzled tibs, and vegetarian delights.
          </p>
        </div>
      </div>

      <CategoryFilter
        categories={CATEGORIES}
        activeCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="dish-grid">
        {filteredDishes.map((dish) => (
          <DishCard key={dish.id} dish={dish} />
        ))}
      </div>
    </div>
  );
}