import Link from "next/link";
import { getDishes, dishes } from "../lib/data";
import DishCard from "../components/DishCard";
import DishPreview from "../components/DishPreview";
import ServicePerks from "../components/ServicePerks";

export default async function HomePage() {
  const allDishes =
    typeof getDishes === "function" ? await getDishes() : dishes;
  const specials = (allDishes || []).filter((dish) => dish?.isSpecial);

  return (
    <div className="home-container">
      {/* Rest of your homepage JSX */}
    </div>
  );
}