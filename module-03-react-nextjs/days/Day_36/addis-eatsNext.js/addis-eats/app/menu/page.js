import DishList from "./DishList";
import CategoryBar from "./CategoryBar";

export default function MenuPage() {
  return (
    <section>
      <h2>Our Menu</h2>

      <CategoryBar />
      <DishList />
    </section>
  );
}
