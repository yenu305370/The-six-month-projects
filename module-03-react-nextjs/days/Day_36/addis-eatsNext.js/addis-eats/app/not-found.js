import { notFound } from "next/navigation";

const dishes = {
  kitfo: {
    name: "Kitfo",
    price: 250,
    description: "Minced beef seasoned with Ethiopian spices.",
  },

  "doro-wot": {
    name: "Doro Wot",
    price: 300,
    description: "Spicy Ethiopian chicken stew served with injera.",
  },

  shiro: {
    name: "Shiro",
    price: 180,
    description: "Traditional Ethiopian chickpea stew.",
  },
};

export default async function DishPage({ params }) {
  const { id } = await params;

  const dish = dishes[id];

  if (!dish) {
    notFound();
  }

  return (
    <section>
      <h2>{dish.name}</h2>
      <p>{dish.description}</p>
      <p>{dish.price} ETB</p>
    </section>
  );
}
