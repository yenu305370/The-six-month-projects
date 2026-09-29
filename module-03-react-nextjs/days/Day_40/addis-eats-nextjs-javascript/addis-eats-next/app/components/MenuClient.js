"use client";

import Image from "next/image";
import { useState } from "react";

const CHANGE_EVENT = "addis-storage-change";

function addToCart(dish) {
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem("addis_cart") || "[]");
  } catch {
    cart = [];
  }

  const existing = cart.find((item) => item.id === dish.id);
  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;
  } else {
    cart.push({
      id: dish.id,
      name: dish.name,
      category: dish.category,
      price: dish.price,
      currency: "ETB",
      image: dish.image,
      quantity: 1,
    });
  }

  localStorage.setItem("addis_cart", JSON.stringify(cart));
  window.dispatchEvent(new Event(CHANGE_EVENT)); // updates the navbar badge
}

export default function MenuClient({ menu }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [addedId, setAddedId] = useState(null);

  const categories = ["All", ...new Set(menu.map((dish) => dish.category))];

  const visibleDishes = menu.filter((dish) => {
    const matchesCategory =
      activeCategory === "All" || dish.category === activeCategory;
    const matchesSearch = dish.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  function handleAdd(dish) {
    addToCart(dish);
    setAddedId(dish.id);
    setTimeout(() => setAddedId(null), 1200);
  }

  return (
    <main>
      <input
        type="search"
        placeholder="Search dishes..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="menu-search"
      />

      <div className="category-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={activeCategory === cat ? "tab active" : "tab"}
          >
            {cat}
          </button>
        ))}
      </div>

      {visibleDishes.length === 0 && <p>No dishes found.</p>}

      <div className="dish-grid">
        {visibleDishes.map((dish) => (
          <article key={dish.id}>
            <Image
              src={dish.image}
              alt={dish.name}
              width={600}
              height={400}
              style={{ width: "100%", height: "auto" }}
            />
            <h3>{dish.name}</h3>
            <p>{dish.description}</p>
            <p>
              {dish.price} ETB · ⭐ {dish.rating} ({dish.reviewCount})
            </p>
            {dish.isBestseller && <span>Bestseller</span>}
            <button type="button" onClick={() => handleAdd(dish)}>
              {addedId === dish.id ? "Added ✓" : "Add to cart"}
            </button>
          </article>
        ))}
      </div>
    </main>
  );
}