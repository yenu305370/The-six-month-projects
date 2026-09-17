import { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Flame, 
  Sparkles, 
  X, 
  ShoppingBag, 
  Clock, 
  Award, 
  ChevronRight, 
  UtensilsCrossed, 
  Bike, 
  RotateCcw, 
  Heart,
  Star,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['All', 'Tibs & Sizzlers', 'Fasting & Vegan', 'Drinks'];

export default function HomeScreen() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [orderType, setOrderType] = useState('delivery');
  const [cart, setCart] = useState([]);
  const [likedItems, setLikedItems] = useState(new Set());
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetch('/menu-data.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load menu');
        return res.json();
      })
      .then((data) => {
        setDishes(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const toggleLike = (id, e) => {
    e.stopPropagation();
    setLikedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addToCart = (dish) => {
    setCart((prev) => [...prev, dish]);
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price, 0);
  }, [cart]);

  const filteredDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchesCat = selectedCategory === 'All' || dish.category === selectedCategory;
      const matchesQuery = !searchTerm.trim() || 
        dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dish.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [dishes, selectedCategory, searchTerm]);

  return (
    <div className="relative space-y-6 pb-28 max-w-xl mx-auto px-4 sm:px-0">
      {/* Header & Order Type Toggle */}
      <header className="flex items-center justify-between pt-2">
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-xl font-black text-ink">Melkam Megeb, Sara!</h1>
            <span className="text-xl">👋</span>
          </div>
          <p className="text-xs text-muted font-medium">Ready for authentic Gursha today?</p>
        </div>

        <div className="flex bg-neutral-100 p-1 rounded-2xl border border-brandBorder shadow-inner text-xs font-bold">
          <button
            type="button"
            onClick={() => setOrderType('delivery')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl transition ${
              orderType === 'delivery' ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delivery</span>
          </button>
          <button
            type="button"
            onClick={() => setOrderType('pickup')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl transition ${
              orderType === 'pickup' ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Takeaway</span>
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-amber-50/80 border border-amber-200/60 p-2.5 rounded-2xl flex flex-col justify-between">
          <span className="flex items-center gap-1 text-[11px] font-bold text-amber-800">
            <Award className="w-3.5 h-3.5 text-amber-600" /> Gursha Club
          </span>
          <div className="mt-1">
            <p className="text-base font-black text-amber-950">340 pts</p>
            <span className="text-[10px] text-amber-700">60 to free Shiro</span>
          </div>
        </div>

        <div className="bg-rose-50/80 border border-rose-200/60 p-2.5 rounded-2xl flex flex-col justify-between">
          <span className="flex items-center gap-1 text-[11px] font-bold text-rose-800">
            <Clock className="w-3.5 h-3.5 text-rose-600" /> Kitchen
          </span>
          <div className="mt-1">
            <p className="text-base font-black text-rose-950">15-25 min</p>
            <span className="text-[10px] text-rose-700">Live order pace</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => dishes[0] && addToCart(dishes[0])}
          disabled={loading || dishes.length === 0}
          className="bg-orange-50/80 border border-orange-200/60 p-2.5 rounded-2xl flex flex-col justify-between text-left hover:bg-orange-100/70 transition disabled:opacity-50"
        >
          <span className="flex items-center gap-1 text-[11px] font-bold text-orange-800">
            <RotateCcw className="w-3.5 h-3.5 text-orange-600" /> Reorder Fast
          </span>
          <div className="mt-1">
            <p className="text-base font-black text-orange-950">+ Shekla</p>
            <span className="text-[10px] text-orange-700 flex items-center">
              Tap to add <ChevronRight className="w-2.5 h-2.5 ml-0.5" />
            </span>
          </div>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative flex items-center bg-white rounded-2xl border border-brandBorder px-3 py-2.5 shadow-sm">
          <Search className="w-4 h-4 text-muted mr-2 flex-shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tibs, beyaynetu, doro wot..."
            className="w-full bg-transparent text-xs font-semibold text-ink placeholder:text-muted/60 outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="p-1 hover:bg-neutral-100 rounded-full text-muted"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className="w-11 h-11 grid place-items-center bg-white border border-brandBorder rounded-2xl text-ink hover:text-orange shadow-sm"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>

      {/* Promotional Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#ba3d1d] via-[#cb4d25] to-[#d65d33] text-white p-5 shadow-lg flex items-center justify-between">
        <div className="z-10 max-w-[62%]">
          <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full mb-2">
            <Flame className="w-3.5 h-3.5 text-gold fill-gold" /> Feast Discount
          </div>
          <h2 className="text-xl font-black leading-tight">25% OFF Tibs</h2>
          <p className="text-[11px] text-white/85 mt-1">Get free delivery on orders over 1,000 ETB.</p>
          <button
            type="button"
            onClick={() => setSelectedCategory('Tibs & Sizzlers')}
            className="mt-3 inline-block bg-white text-orange font-black text-xs px-4 py-2 rounded-xl shadow active:scale-95 transition"
          >
            Order Tibs
          </button>
        </div>
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-white/20 overflow-hidden shadow-2xl flex-shrink-0">
          <img
            src="https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=600&q=80"
            alt="Featured Plate"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Category Horizontal Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none items-center">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-2xl text-xs font-bold border transition active:scale-95 ${
                isActive
                  ? 'bg-ink text-white border-ink shadow-sm'
                  : 'bg-white text-muted border-brandBorder hover:border-neutral-400 hover:text-ink'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Dishes Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-orange">
              {selectedCategory}
            </span>
            <h2 className="text-base font-black text-ink">
              {searchTerm ? `Matches for "${searchTerm}"` : "Featured Menu"}
            </h2>
          </div>
          <span className="text-xs font-bold text-muted">
            {filteredDishes.length} {filteredDishes.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-56 bg-neutral-100 rounded-2xl animate-pulse border border-brandBorder" />
            ))}
          </div>
        ) : filteredDishes.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredDishes.map((dish) => (
              <div 
                key={dish.id} 
                className="bg-white rounded-2xl p-2.5 border border-brandBorder shadow-sm flex flex-col justify-between relative group hover:shadow-md transition"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2 bg-neutral-100">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  {dish.isBestseller && (
                    <span className="absolute top-2 left-2 bg-orange text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow">
                      Bestseller
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => toggleLike(dish.id, e)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/85 shadow-sm border border-brandBorder"
                    aria-label="Favorite"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        likedItems.has(dish.id) ? 'fill-rose-500 text-rose-500' : 'text-neutral-500'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-col flex-1">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-neutral-500 mb-0.5">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>{dish.rating}</span>
                    <span>({dish.reviewCount})</span>
                    <span className="mx-1">•</span>
                    <span>{dish.prepTime}</span>
                  </div>

                  <h3 className="text-xs font-black text-ink leading-tight line-clamp-1">{dish.name}</h3>
                  <p className="text-[10px] text-muted line-clamp-2 mt-1 flex-1">
                    {dish.description}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-brandBorder/60 flex items-center justify-between">
                    <span className="text-xs font-black text-ink">{dish.price} ETB</span>
                    <button
                      type="button"
                      onClick={() => addToCart(dish)}
                      className="w-7 h-7 rounded-lg bg-ink text-white flex items-center justify-center hover:bg-orange active:scale-95 transition"
                      aria-label="Add item"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-white rounded-3xl border border-brandBorder space-y-2">
            <p className="text-sm font-bold text-ink">No plates found</p>
            <p className="text-xs text-muted">Try adjusting your filters or search keywords.</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
              }}
              className="mt-2 text-xs font-bold text-orange hover:underline"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Floating Active Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-5 inset-x-4 max-w-md mx-auto z-50 animate-in slide-in-from-bottom-5">
          <div className="bg-ink text-white rounded-2xl p-3 shadow-2xl flex items-center justify-between border border-neutral-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange flex items-center justify-center relative">
                <ShoppingBag className="w-5 h-5 text-white" />
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-[10px] font-black w-5 h-5 rounded-full grid place-items-center ring-2 ring-ink">
                  {cart.length}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold">Current Order</p>
                <p className="text-xs text-white/70 font-semibold">{cartTotal} ETB • {orderType}</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/cart')}
              className="bg-orange hover:bg-orange/90 text-white text-xs font-black px-4 py-2 rounded-xl transition active:scale-95 flex items-center gap-1"
            >
              Checkout <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}