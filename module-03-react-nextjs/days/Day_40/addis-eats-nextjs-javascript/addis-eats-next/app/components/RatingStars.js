"use client";

import { useState } from "react";

export default function RatingStars({ initialRating = 4.8, totalReviews = 42, onRate }) {
  const [rating, setRating] = useState(initialRating);
  const [hovered, setHovered] = useState(0);

  const handleClick = (value) => {
    setRating(value);
    if (onRate) onRate(value);
  };

  return (
    <div className="rating-container" aria-label={`Rating: ${rating} out of 5 stars`}>
      <div className="stars-group" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star-btn ${star <= (hovered || Math.round(rating)) ? "filled" : ""}`}
            onMouseEnter={() => setHovered(star)}
            onClick={() => handleClick(star)}
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="rating-score">{Number(rating).toFixed(1)}</span>
      <span className="rating-count">({totalReviews})</span>
    </div>
  );
}