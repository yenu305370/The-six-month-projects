import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import DishCard from '../components/DishCard';
import { useCartStore } from '../store/useCartStore';
import { formatETB } from '../utils/formatCurrency';

const CATEGORIES = ['All', 'Tibs & Sizzlers', 'Fasting & Vegan', 'Drinks'];

export default function MenuScreen() {
  const [dishes, setDishes] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'All';
  const currentSearch = searchParams.get('search') || '';

  const { getSubtotal, getItemCount } = useCartStore();

  useEffect(() => {
    fetch('/menu-data.json')
      .then((res) => res.json())
      .then((data) => {
        setDishes(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleCategoryClick = (cat) => {
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const handleSearchChange = (term) => {
    if (term) {
      searchParams.set('search', term);
    } else {
      searchParams.delete('search');
    }
    setSearchParams(searchParams);
  };

  const filteredDishes = dishes.filter((dish) => {
    const matchesCat = selectedCategory === 'All' || dish.category === selectedCategory;
    const matchesSearch =
      dish.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
      dish.description.toLowerCase().includes(currentSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Replaces nested ternary operation (S3358)
  let dishListContent;
  if (loading) {
    dishListContent = (
      <div className="text-center py-12 text-muted text-xs">
        Loading fresh ingredients...
      </div>
    );
  } else if (filteredDishes.length === 0) {
    dishListContent = (
      <div className="text-center py-12 bg-white rounded-3xl border border-brandBorder">
        <p className="font-bold text-sm text-ink">No dishes found</p>
        <p className="text-xs text-muted mt-1">Try another category or search term.</p>
      </div>
    );
  } else {
    dishListContent = (
      <div className="grid grid-cols-2 gap-3">
        {filteredDishes.map((dish) => (
          <DishCard key={dish.id} dish={dish} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="relative flex items-center bg-white rounded-2xl border border-brandBorder px-3 py-2.5 shadow-sm">
        <Search className="w-4 h-4 text-muted mr-2" />
        <input
          type="text"
          value={currentSearch}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Filter menu items..."
          className="w-full bg-transparent text-xs font-semibold text-ink outline-none"
        />
        {currentSearch && (
          <button
            type="button"
            onClick={() => handleSearchChange('')}
            className="text-muted text-xs font-bold px-1 hover:text-ink"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryClick(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-orange text-white shadow-sm'
                : 'bg-white text-muted border border-brandBorder hover:border-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs font-bold text-muted pt-1">
        <span>{selectedCategory} ({filteredDishes.length} items)</span>
      </div>

      {dishListContent}

      {getItemCount() > 0 && (
        <div className="fixed bottom-16 inset-x-0 z-40 px-4">
          <Link
            to="/cart"
            className="max-w-md mx-auto bg-ink text-white p-3 rounded-2xl shadow-xl flex items-center justify-between border border-white/10 hover:bg-black transition"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-orange flex items-center justify-center font-black text-xs text-white">
                {getItemCount()}
              </span>
              <div>
                <div className="text-[10px] text-white/70 uppercase tracking-wider font-bold">Selected</div>
                <div className="font-extrabold text-sm">{formatETB(getSubtotal())}</div>
              </div>
            </div>
            <span className="flex items-center gap-1 font-bold text-xs bg-orange px-3 py-1.5 rounded-xl">
              View Cart &gt;
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}