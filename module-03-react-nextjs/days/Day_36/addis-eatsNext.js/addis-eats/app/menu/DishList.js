import Link from "next/link";

const dishes = [
  {
    id: "kitfo",
    name: "Kitfo",
    price: 250,
    description: "Minced beef seasoned with Ethiopian spices.",
  },
  {
    id: "doro-wot",
    name: "Doro Wot",
    price: 300,
    description: "Spicy Ethiopian chicken stew served with injera.",
  },
  {
    id: "shiro",
    name: "Shiro",
    price: 180,
    description: "Traditional Ethiopian chickpea stew.",
  },
];

export default function DishList() {
  return (
    <div>
      {dishes.map((dish) => (
        <article key={dish.id}>
          <h3>{dish.name}</h3>

          <p>{dish.description}</p>

          <p>{dish.price} ETB</p>

          <Link href={`/menu/${dish.id}`}>
            View Dish
          </Link>
        </article>
      ))}
    </div>
  );
}
