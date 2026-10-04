import DishCard from "../components/DishCard";

const DISHES = [
  { id: "1", name: "Doro Wat", price: 380, description: "Slow-cooked spicy chicken stew with hard-boiled egg" },
  { id: "2", name: "Beyaynetu", price: 250, description: "Assorted vegetarian combo on teff injera" },
  { id: "3", name: "Kitfo", price: 420, description: "Minced raw beef seasoned with mitmita and niter kibbeh" },
  { id: "4", name: "Tibs", price: 350, description: "Sautéed sliced beef with onions, rosemary, and peppers" }
];

export default function MenuPage() {
  return (
    <div style={{ padding: "2rem" }}>
      <h2>Our Menu</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1.5rem" }}>
        {DISHES.map((dish) => (
          <DishCard key={dish.id} dish={dish} />
        ))}
      </div>
    </div>
  );
}