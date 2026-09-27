"use client";

import { useEffect } from "react";

export default function MenuError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container error-box">
      <h2>We couldn&apos;t load the menu.</h2>

      <p>
        Something went wrong while getting the dishes.
      </p>

      <button
        type="button"
        className="button"
        onClick={() => reset()}
      >
        Try again
      </button>
    </div>
  );
}
