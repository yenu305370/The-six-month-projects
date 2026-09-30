// app/menu/page.js
import SearchBox from './SearchBox';
import DishList from './DishList';

export default function MenuPage() {
  return (
    <main className="max-w-5xl mx-auto py-12 px-4 space-y-10">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Addis Eats Menu</h1>
        <p className="text-gray-500">Explore traditional authentic dishes</p>
      </div>

      <section>
        <SearchBox />
      </section>

      <section className="pt-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6">All Dishes</h2>
        <DishList />
      </section>
    </main>
  );
}