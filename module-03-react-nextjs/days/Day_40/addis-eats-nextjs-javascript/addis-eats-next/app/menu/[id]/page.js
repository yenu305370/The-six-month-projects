import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import { getDish, getDishes } from "@/lib/data";

export async function generateStaticParams() {
  const dishes = await getDishes();

  return dishes.map((dish) => ({
    id: dish.id,
  }));
}

export default async function DishPage({ params }) {
  const { id } = await params;

  const dish = await getDish(id);

  if (!dish) {
    notFound();
  }

  return (
    <div className="container">
      <div className="dish-detail">
        <div className="dish-detail-image">
          {dish.image}
        </div>

        <div>
          <span className="category">
            {dish.category}
          </span>

          <h1>{dish.name}</h1>

          <p className="large-text">
            {dish.description}
          </p>

          <p className="price">
            {dish.price} ETB
          </p>

          <AddToCartButton dish={dish} />

          <div className="detail-links">
            <Link href="/menu">← Back to menu</Link>
            <Link href="/cart">View cart →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
