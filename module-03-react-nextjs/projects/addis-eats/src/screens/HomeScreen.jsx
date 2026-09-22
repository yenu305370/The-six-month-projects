import { useState } from 'react';
import { Bell, ChevronDown, ChevronRight, Clock3, Heart, Moon, Plus, Search, SlidersHorizontal, Star, Sun } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.jsx';
import { useCartStore } from '../store/useCartStore';
import { MENU_ITEMS } from '../data/menuData';
import habeshaRestaurantImage from '../assets/image/Habesha_Resturant3.jpg';

export default function HomeScreen() {
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const { isDarkMode, isNotificationOpen, setIsNotificationOpen, setIsDarkMode, setIsRatingOpen } = useOutletContext();
  const [searchTerm, setSearchTerm] = useState('');

  const featuredDishes = MENU_ITEMS.slice(0, 4);
  const categories = [
    { label: 'All', icon: '🍽️' },
    { label: 'Tibs & Meats', icon: '🥩' },
    { label: 'Veggie / Beyaynetu', icon: '🥬' },
    { label: 'Drinks', icon: '☕' }
  ];

  const handleAddToCart = (dish) => addItem(dish, { spice: 'Standard' });
  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/menu?search=${encodeURIComponent(query)}` : '/menu');
  };
  const getCategoryPath = (label) => {
    if (label === 'Tibs & Meats') return '/menu?category=Meat';
    if (label === 'Veggie / Beyaynetu') return '/menu?category=Vegetarian';
    return '/menu';
  };

  return (
    <div className={`space-y-5 ${isDarkMode ? 'text-cream' : 'text-ink'}`}>
      <header className="-mx-4 -mt-4 flex items-center justify-between bg-[#12213a] px-4 py-4 text-white shadow-[0_8px_20px_rgba(18,33,58,0.18)]">
        <button type="button" onClick={() => navigate('/')} className="flex items-center gap-3 text-left">
          <BrandLogo light />
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#b9c7dc]">Deliver to</span>
            <span className="flex items-center gap-1 text-sm font-extrabold text-white">Bole, Addis Ababa <ChevronDown className="h-3.5 w-3.5 text-orange" /></span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setIsRatingOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#263e63] text-[#f0b36f] transition hover:bg-orange hover:text-white" aria-label="Rate your experience"><Star className="h-4 w-4 fill-current" /></button>
          <button type="button" onClick={() => setIsNotificationOpen(!isNotificationOpen)} className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#263e63] text-white transition hover:bg-orange" aria-label="Notifications"><Bell className="h-5 w-5" /><span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-orange" /></button>
          <button type="button" onClick={() => setIsDarkMode(!isDarkMode)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#263e63] text-white transition hover:bg-orange" aria-label="Toggle dark mode">{isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
        </div>
      </header>

      <section>
        <p className="text-sm font-medium text-muted">What are you craving today?</p>
        <h1 className="mt-1 text-[25px] font-black tracking-tight text-ink">Melkam Megeb, Yenu! 👋</h1>
      </section>

      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search tibs, doro wot, fasting platter" className="w-full rounded-2xl border border-stone-200 bg-[#f5f2ed] py-3 pl-10 pr-3 text-xs text-ink outline-none placeholder:text-stone-400 focus:border-orange focus:ring-2 focus:ring-orange/15" />
        </div>
        <button type="submit" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eee8df] text-ink transition hover:bg-orange hover:text-white" aria-label="Open menu search"><SlidersHorizontal className="h-4 w-4" /></button>
      </form>

      <section className="relative min-h-[210px] overflow-hidden rounded-2xl bg-[#8e2f1b] text-white shadow-[0_14px_28px_rgba(175,57,29,0.25)]">
        <img src={habeshaRestaurantImage} alt="Habesha restaurant" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#6d2415]/95 via-[#8e2f1b]/75 to-[#8e2f1b]/20" />
        <div className="relative z-10 max-w-[230px] p-4">
          <span className="inline-flex rounded-full bg-[#e88358]/80 px-2 py-1 text-[9px] font-black uppercase tracking-wide">⚡ Gursha fest special</span>
          <h2 className="mt-2 text-[22px] font-black leading-tight">25% OFF Combos</h2>
          <p className="mt-1 text-[11px] font-medium leading-relaxed text-white">Special Tibs & Beyaynetu combos made fresh today.</p>
          <div className="mt-3 flex items-center gap-2"><span className="rounded-lg bg-[#f4a06f]/60 px-2 py-1 text-[9px] font-black">GURSHA25</span><button type="button" onClick={() => navigate('/menu')} className="rounded-full bg-white px-4 py-2 text-[10px] font-black text-[#a93b20] shadow-sm">Claim Now</button></div>
        </div>
      </section>

      <div className="scrollbar-none flex min-w-0 gap-1.5 overflow-x-auto pb-2">
        {categories.map((category) => <button key={category.label} type="button" onClick={() => navigate(getCategoryPath(category.label))} className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[9px] font-bold leading-none whitespace-nowrap sm:px-3 sm:text-[10px] ${category.label === 'All' ? 'bg-[#171717] text-white' : 'bg-[#f5f2ed] text-stone-600'}`}><span className="text-xs">{category.icon}</span><span>{category.label}</span></button>)}
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.14em] text-orange">◉ Handpicked flavors</p><h2 className="mt-1 text-xl font-black text-ink">Chef&apos;s Specials</h2></div><button type="button" onClick={() => navigate('/menu')} className="flex items-center gap-1 text-[10px] font-bold text-orange">See All <ChevronRight className="h-3 w-3" /></button></div>
        <div className="scrollbar-none flex gap-3 overflow-x-auto pb-2">
          {featuredDishes.map((dish, index) => (
            <article key={dish.id} className="w-[238px] shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-[#fffdf9] shadow-[0_8px_22px_rgba(60,48,38,0.07)]">
              <button type="button" onClick={() => navigate(`/menu/${dish.id}`)} className="block w-full text-left">
                <div className="relative h-32 overflow-hidden bg-stone-200"><img src={dish.image} alt={dish.name} className="standard-image" /><span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[9px] font-black text-orange">{index === 0 ? '🏆 Bestseller' : '🥬 Vegetarian'}</span><span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-orange"><Heart className="h-4 w-4 fill-orange" /></span></div>
                <div className="p-3"><div className="flex items-center gap-1 text-[10px] text-muted"><Clock3 className="h-3 w-3 text-green" /> 25-35 min <span className="ml-auto flex items-center gap-0.5 text-[#b9853e]"><Star className="h-3 w-3 fill-current" /> 4.9</span></div><h3 className="mt-1 text-sm font-black text-ink">{dish.name}</h3><p className="mt-1 line-clamp-1 text-[10px] text-muted">{dish.description}</p><div className="mt-2"><p className="text-[8px] font-bold uppercase text-muted">Price</p><p className="text-sm font-black text-orange">ETB {dish.price}</p></div></div>
              </button>
              <div className="flex justify-end px-3 pb-3"><button type="button" onClick={() => handleAddToCart(dish)} className="flex h-8 w-8 items-center justify-center rounded-full bg-orange text-white shadow-sm transition hover:bg-orange-dark" aria-label={`Add ${dish.name} to cart`}><Plus className="h-4 w-4" /></button></div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
