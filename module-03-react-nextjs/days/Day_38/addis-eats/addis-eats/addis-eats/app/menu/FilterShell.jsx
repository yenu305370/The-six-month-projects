"use client";

import { useState } from "react";
import CategoryBar from "./CategoryBar";

export default function FilterShell({ children }) {
  const [, setSelectedCategory] = useState("All");

  return (
    <div className="space-y-6">
      <CategoryBar onCategoryChange={setSelectedCategory} />
      {/* Server Component rendered content passed down as children */}
      <div>{children}</div>
    </div>
  );
}