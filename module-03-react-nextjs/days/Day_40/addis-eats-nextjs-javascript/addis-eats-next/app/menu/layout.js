import { Suspense } from "react";
import CategoryBar from "../../components/CategoryBar";

export default function MenuLayout({ children }) {
  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 className="section-title">Our Menu</h1>
        <p className="section-desc">
          Select a category to filter authentic Ethiopian dishes.
        </p>
      </div>

      <div className="menu-layout-container">
        {/* CategoryBar uses useSearchParams, so wrap in Suspense */}
        <Suspense
          fallback={
            <div
              className="category-bar"
              style={{ height: "180px", opacity: 0.5 }}
            />
          }
        >
          <CategoryBar />
        </Suspense>

        {/* Child views: /menu or /menu/[id] */}
        <div style={{ flex: 1, width: "100%" }}>
          {children}
        </div>
      </div>
    </div>
  );
}