import Link from "next/link";
import { getDishes, dishes } from "../lib/data";
import DishCard from "../components/DishCard";
import DishPreview from "../components/DishPreview";
import ServicePerks from "../components/ServicePerks";

export const metadata = {
  title: "Addis Eats | Authentic Ethiopian Cuisine",
  description:
    "Freshly prepared traditional stews, tibs, and vegetarian dishes delivered in Addis Ababa.",
};

export default function HomePage() {
  const allDishes = typeof getDishes === "function" ? getDishes() : dishes;
  const specials = (allDishes || []).filter((dish) => dish.isSpecial);

  return (
    <div className="home-container">
      {/* Hero Welcome Banner */}
      <section className="hero-banner" aria-label="Welcome Banner">
        <span className="hero-subtitle">Welcome to Addis Eats</span>
        <h1 className="hero-title">Authentic Taste, Delivered.</h1>
        <p className="hero-desc">
          Freshly made traditional stews, sizzled tibs, and vegetarian delights
          prepared with authentic Ethiopian spices.
        </p>
        <div>
          <Link href="/menu" className="btn-white">
            Explore Full Menu →
          </Link>
        </div>
      </section>

      {/* Express Delivery & Curbside Takeaway */}
      <ServicePerks />

      {/* Live API Featured Dish Spotlight */}
      <section className="spotlight-section" aria-label="Featured Dish Spotlight">
        <div className="section-header spotlight-header">
          <div>
            <h2 className="section-title">Chef&apos;s Daily Spotlight</h2>
            <p className="section-desc">
              Live preview loaded directly from our dishes API.
            </p>
          </div>
        </div>

        <DishPreview dishId="1" />
      </section>

      {/* Today's Specials Grid */}
      <section className="specials-section" aria-label="Chef Specials">
        <div className="section-header">
          <div>
            <h2 className="section-title">Today&apos;s Specials</h2>
            <p className="section-desc">
              Hand-picked chef specials available for immediate order.
            </p>
          </div>
          <Link href="/menu" className="link-action">
            View all →
          </Link>
        </div>

        <div className="dish-grid">
          {specials.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>
    </div>
  );
}