import Link from "next/link";

import { getDishes } from "../lib/data";

import DishCard from "../components/DishCard";
import DishPreview from "../components/DishPreview";
import ServicePerks from "../components/ServicePerks";

export default function HomePage() {
  const allDishes = getDishes();

  const specials = allDishes.filter(
    (dish) => dish?.isSpecial
  );

  return (
    <main className="home-container">

      {/* Hero */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tagline">
            Authentic Ethiopian Cuisine
          </span>

          <h1 className="hero-title">
            Experience the Rich Flavors of Addis
          </h1>

          <p className="hero-description">
            From slow-simmered stews to sizzling
            seasoned meats, enjoy traditional
            recipes crafted with authentic herbs
            and fresh ingredients.
          </p>

          <div className="hero-actions">
            <Link
              href="/menu"
              className="btn-primary"
            >
              Explore Full Menu
            </Link>
          </div>
        </div>
      </section>

      {/* Today's Specials */}
      <section className="specials-section">
        <div className="section-header">
          <span className="eyebrow">
          </span>

          <p>
            Hand-picked favorites recommended
            by our chef.
          </p>
        </div>

        <div className="dish-grid">
          {specials.length > 0 ? (
            specials.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
              />
            ))
          ) : (
            <div className="empty-notice">
              <h3>No specials available</h3>

              <p>
                chef selections.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Dish */}
      {specials.length > 0 && (
        <section className="preview-section">
          <DishPreview dish={specials[0]} />
        </section>
      )}

      {/* Service Perks */}
      <section className="perks-section">
        <ServicePerks />
      </section>

    </main>
  );
}