"use client";

import { useState } from "react";

const CATEGORIES = ["All", "Traditional Stews", "Vegetarian", "Grilled Meat", "Sides"];

export default function CategoryBar({ onCategoryChange }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const handleSelect = (category) => {
    setActiveCategory(category);
    if (onCategoryChange) {
      onCategoryChange(category);
    }
  };

  return (
    <div className="flex gap-2 overflow-x-auto py-3 border-b border-gray-200">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => handleSelect(cat)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
            activeCategory === cat
              ? "bg-emerald-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}