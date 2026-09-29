// components/DishList.js
import DishCard from "./DishCard";

export default function DishList({ dishes }) {
  if (dishes.length === 0) {
    return <p className="text-gray-500 py-8">No dishes match this selection.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
      {dishes.map((dish) => (
        <DishCard key={dish.id} dish={dish} />
      ))}
    </div>
  );
}