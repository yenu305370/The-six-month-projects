import Link from "next/link";
import CategoryBar from "@/components/CategoryBar";
import AddToCartButton from "@/components/AddToCartButton";
import { getCategories, getDishes } from "@/lib/data";

export const revalidate = 3600;

export default async function MenuPage({ searchParams }) {
  const [dishes, categories] = await Promise.all([
    getDishes(),
    getCategories(),
  ]);

  const params = await searchParams;
  const category = params?.category || "all";

  const filteredDishes =
    category === "all"
      ? dishes
      : dishes.filter((dish) => dish.category === category);

  return (
    <div className="menu-page">
      <CategoryBar categories={categories} />

      {filteredDishes.length === 0 ? (
        <div className="empty-state">
          <h2>No dishes found</h2>
          <p>Try another category.</p>
        </div>
      ) : (
        <div className="dish-grid">
          {filteredDishes.map((dish) => (
            <article className="dish-card" key={dish.id}>
              <div className="dish-image">{dish.image}</div>

              <span className="category">
                {dish.category}
              </span>

              <h2>{dish.name}</h2>

              <p>{dish.description}</p>

              <div className="dish-footer">
                <strong>{dish.price} ETB</strong>

                <Link
                  href={`/menu/${dish.id}`}
                  className="text-link"
                >
                  Details
                </Link>
              </div>

              <AddToCartButton dish={dish} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
