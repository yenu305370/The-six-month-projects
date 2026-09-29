"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function DishPreview({ dishId = "1" }) {
  const [dish, setDish] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadDish() {
      try {
        const res = await fetch(`/api/dishes/${dishId}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setDish(data);
          }
        }
      } catch (err) {
        console.error("Failed to load dish preview:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDish();

    return () => {
      isMounted = false;
    };
  }, [dishId]);

  if (loading) {
    return (
      <div className="preview-loading">
        <p>Loading dish preview...</p>
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="preview-loading">
        <p>Dish not found.</p>
      </div>
    );
  }

  return (
    <article className="preview-card">
      {dish.image && (
        <div className="preview-image-wrapper">
          <Image
            src={dish.image}
            alt={dish.name}
            fill
            sizes="(max-width: 768px) 100vw, 420px"
            className="preview-image"
            priority
          />
        </div>
      )}

      <div className="preview-content">
        <div className="preview-header">
          <h3 className="preview-title">{dish.name}</h3>
          <span className="dish-badge">{dish.category}</span>
        </div>
        <p className="preview-desc">{dish.description}</p>
        <div className="preview-footer">
          <span className="dish-price">
            {dish.price} {dish.currency || "ETB"}
          </span>
        </div>
      </div>
    </article>
  );
}