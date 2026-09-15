import { Heart, Plus, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useCartStore } from '../store/useCartStore';
import { formatETB } from '../utils/formatCurrency';

export default function DishCard({ dish }) {
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const addItem = useCartStore((state) => state.addItem);
  const favoriteActive = isFavorite(dish.id);

  return (
    <div className="bg-white rounded-3xl p-3 border border-brandBorder shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
      <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-cream-dark">
        <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />

        {dish.isBestseller && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-gold text-ink font-extrabold text-[10px] rounded-md backdrop-blur-sm">
            Bestseller
          </span>
        )}

        <button
          type="button"
          aria-label={favoriteActive ? `Remove ${dish.name} from favorites` : `Add ${dish.name} to favorites`}
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(dish);
          }}
          className={`absolute top-2 right-2 w-7 h-7 grid place-items-center rounded-full bg-white/90 shadow transition-transform active:scale-90 ${
            favoriteActive ? 'text-orange' : 'text-ink hover:text-orange'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${favoriteActive ? 'fill-orange stroke-orange' : ''}`} />
        </button>
      </div>

      <div className="pt-2 flex-1 flex flex-col justify-between">
        <Link to={`/menu/${dish.id}`} className="block focus:outline-none">
          <div className="flex items-center gap-3 text-muted text-[10px] font-bold">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-orange" /> {dish.prepTime}
            </span>
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-gold fill-gold" /> {dish.rating}
            </span>
          </div>

          <h3 className="font-bold text-sm text-ink mt-1 line-clamp-1">{dish.name}</h3>
          <p className="text-[11px] text-muted line-clamp-2 mt-0.5 leading-snug">{dish.description}</p>
        </Link>

        <div className="flex items-center justify-between mt-3 pt-2 border-t border-brandBorder/50">
          <div>
            <div className="text-[9px] uppercase tracking-wider text-muted font-bold">Price</div>
            <div className="font-black text-xs text-orange">{formatETB(dish.price)}</div>
          </div>
          <button
            type="button"
            onClick={() => addItem(dish, { spice: dish.spiceLevel })}
            aria-label={`Add ${dish.name} to cart`}
            className="w-8 h-8 rounded-full bg-orange text-white grid place-items-center hover:bg-orange-dark active:scale-95 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}