import Search from './Search';
import DishCard from '@/components/DishCard';
import { getDishes } from '@/lib/data';

export const metadata = {
  title: 'Menu | Addis Eats',
  description: 'Explore our authentic Ethiopian dishes and order online.',
};

export default async function MenuPage({ searchParams }) {
  const params = await searchParams;
  const query = params?.q || '';
  const category = params?.category || 'All';

  const dishes = await getDishes(query, category);

  return (
    <main className="max-w-7xl mx-auto p-6 md:p-10">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-1">Our Culinary Menu</h1>
        <p className="text-slate-500 text-xs">Handcrafted authentic Ethiopian dishes delivered fresh.</p>
      </div>

      <Search initialQuery={query} initialCategory={category} />

      {dishes.length === 0 ? (
        <p className="text-slate-400 text-sm py-12 text-center">No dishes found matching your search.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {dishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}
    </main>
  );
}