// app/menu/page.js
import { promises as fs } from "node:fs";
import path from "node:path";
import Image from "next/image";

// Always read the latest menu.json (useful if your API edits it)
export const dynamic = "force-dynamic";

async function getMenu() {
  try {
    const file = path.join(process.cwd(), "public", "menu.json");
    const data = await fs.readFile(file, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to load menu.json:", error);
    return [];
  }
}

export default async function MenuPage() {
  const menu = await getMenu();
  const categories = [...new Set(menu.map((dish) => dish.category))];

  if (menu.length === 0) {
    return (
      <main>
        <p>Menu is not available right now. Please try again later.</p>
      </main>
    );
  }

  return (
    <main>
      {categories.map((cat) => (
        <section key={cat}>
          <h2>{cat}</h2>
          <div className="dish-grid">
            {menu
              .filter((dish) => dish.category === cat)
              .map((dish) => (
                <article key={dish.id}>
                  <Image
                    src={dish.image}
                    alt={dish.name}
                    width={600}
                    height={400}
                    style={{ width: "100%", height: "auto" }}
                  />
                  <h3>{dish.name}</h3>
                  <p>{dish.description}</p>
                  <p>
                    {dish.price} ETB · ⭐ {dish.rating} ({dish.reviewCount})
                  </p>
                  {dish.isBestseller && <span>Bestseller</span>}
                </article>
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}