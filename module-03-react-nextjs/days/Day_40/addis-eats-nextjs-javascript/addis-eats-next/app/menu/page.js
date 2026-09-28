"use client";

import { useMemo, useState } from "react";
import {
  MENU_ITEMS,
  CATEGORIES,
} from "../../lib/data";

import DishCard from "../../components/DishCard";
import CategoryFilter from "../../components/CategoryBar";

export default function MenuPage() {
  const [activeCategory, setActiveCategory] =
    useState("All");

  const filteredDishes = useMemo(() => {
    if (activeCategory === "All") {
      return MENU_ITEMS;
    }

    return MENU_ITEMS.filter(
      (dish) =>
        dish.category === activeCategory
    );
  }, [activeCategory]);

  return (
    <main className="menu-page">
      <section className="section-header">
        <span className="eyebrow">
          Addis Eats
        </span>

        <h1>Our Menu</h1>

        <p>
          Explore authentic Ethiopian dishes
          prepared with traditional ingredients
          and rich cultural flavors.
        </p>
      </section>

      <CategoryFilter
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <section
        className="dish-grid"
        aria-live="polite"
      >
        {filteredDishes.length > 0 ? (
          filteredDishes.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
            />
          ))
        ) : (
          <div className="empty-notice">
            <h3>No dishes found</h3>
          </div>
        )}
      </section>
    </main>
  );
}