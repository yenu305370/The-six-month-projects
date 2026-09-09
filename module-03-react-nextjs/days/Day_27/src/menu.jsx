import DishCard from './DishCard';

export default function Menu({ items }) {
  return (
    <main className="menu-grid">
      {items.map((dish) => (
        <DishCard key={dish.id} dish={dish} />
      ))}
    </main>
  );
}