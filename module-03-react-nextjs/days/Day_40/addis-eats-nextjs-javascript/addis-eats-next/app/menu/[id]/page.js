import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "../../../components/AddToCartButton";

async function fetchDish(id) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/dishes/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    return await res.json();
  } catch (err) {
    console.error("Failed to load dish from API:", err);
    return null;
  }
}

export default async function DishDetailPage({ params }) {
  const { id } = await params;
  const dish = await fetchDish(id);

  if (!dish) {
    notFound();
  }

  const imageSrc = typeof dish.image === "object" ? dish.image.src : dish.image;

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1rem" }}>
      <Link href="/menu" className="link-action" style={{ marginBottom: "1.5rem", display: "inline-block" }}>
        ← Back to Menu
      </Link>

      <div className="dish-card" style={{ padding: "2rem" }}>
        {imageSrc && (
          <div
            className="dish-image-wrapper"
            style={{
              position: "relative",
              width: "100%",
              height: "360px",
              borderRadius: "1rem",
              overflow: "hidden",
              marginBottom: "1.5rem",
            }}
          >
            <Image
              src={imageSrc}
              alt={dish.name}
              fill
              sizes="(max-width: 800px) 100vw, 800px"
              priority
              style={{ objectFit: "cover" }}
            />
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 className="dish-title" style={{ fontSize: "2rem" }}>{dish.name}</h1>
          <span className="dish-badge">{dish.category}</span>
        </div>

        <p className="dish-description" style={{ fontSize: "1.1rem", margin: "1.5rem 0" }}>
          {dish.description}
        </p>

        <div className="dish-card-footer" style={{ paddingTop: "1.5rem" }}>
          <span className="dish-price" style={{ fontSize: "1.8rem" }}>{dish.price} ETB</span>
          <AddToCartButton dish={dish} />
        </div>
      </div>
    </div>
  );
}