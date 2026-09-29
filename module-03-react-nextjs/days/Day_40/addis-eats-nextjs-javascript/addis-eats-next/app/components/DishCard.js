"use client";

import Image from "next/image";
import { useCart } from "../context/CartContext";
import { useApp } from "../context/AppContext";

export default function DishCard({ dish }) {
  const { addToCart } = useCart();
  const { notify } = useApp();

  function handleAdd() {
    addToCart(dish);
    notify(`Added ${dish.name} to your order!`, "success");
  }

  return (
    <div className="dish-card">
      <div className="dish-image-wrapper">
        <Image
          src={dish.image}
          alt={dish.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          style={{ objectFit: "cover" }}
        />
        {dish.isSpecial && <span className="badge-special">Special</span>}
      </div>
      <div className="dish-body">
        <h3 className="dish-title">{dish.name}</h3>
        <p className="dish-desc">{dish.description}</p>
        <div className="dish-footer">
          <span className="dish-price">{dish.price} ETB</span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleAdd}
          >
            + Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}