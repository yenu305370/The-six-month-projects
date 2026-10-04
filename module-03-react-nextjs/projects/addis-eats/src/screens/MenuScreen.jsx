import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DishCard from '../components/DishCard.jsx';
import { useCartStore } from '../store/useCartStore';
import { CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { navigateSafely } from '../utils/navigateSafely';

export default function MenuScreen() {
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = [item.name, item.category, item.description].some((value) =>
      value.toLowerCase().includes(normalizedSearch)
    );

    return matchesCategory && matchesSearch;
  });

  const handleSelectDish = (dish) => navigateSafely(navigate, `/menu/${dish.id}`);
  const handleAddToCart = (dish) => {
    addItem(dish, { spice: 'Standard' });
    navigateSafely(navigate, '/cart');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">Our Menu</h1>
        <p className="text-muted text-sm mt-1">Select your favorite Ethiopian delicacies</p>
      </div>

      <div className="relative">
        <label htmlFor="menu-search" className="sr-only">
          Search dishes
        </label>
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true">
          🔍
        </span>
        <input
          id="menu-search"
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search dishes, ingredients, or categories..."
          className="w-full rounded-2xl border border-stone-300 bg-[#fffdf9] py-3 pl-10 pr-10 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-orange focus:ring-2 focus:ring-orange/20"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            aria-label="Clear dish search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-lg leading-none text-muted transition hover:text-ink"
          >
            ×
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-orange text-white shadow'
                : 'bg-[#eee8df] text-stone-600 hover:bg-stone-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 px-4 py-10 text-center">
          <p className="font-semibold text-ink">No dishes found</p>
          <p className="mt-1 text-sm text-muted">Try a different search or category.</p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
            }}
            className="mt-4 rounded-xl bg-orange px-4 py-2 text-xs font-bold text-white transition hover:bg-orange-dark"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              onSelectDish={handleSelectDish}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}