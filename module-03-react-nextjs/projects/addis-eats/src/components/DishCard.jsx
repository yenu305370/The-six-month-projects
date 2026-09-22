import { Heart } from 'lucide-react';
import { useFavoritesStore } from '../store/useFavoritesStore';

export default function DishCard({ dish, onSelectDish, onAddToCart }) {
  const { name, price, description, image, category } = dish;
  const isFavorite = useFavoritesStore((state) => state.isFavorite(dish.id));
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  return (
    <div className="bg-[#fffdf9] rounded-2xl overflow-hidden border border-stone-200 shadow-[0_14px_35px_rgba(60,48,38,0.08)] flex flex-col justify-between">
      <div className="relative">
        <button
          type="button"
          onClick={() => onSelectDish?.(dish)}
          className="text-left w-full group focus:outline-none focus:ring-2 focus:ring-orange rounded-t-xl"
        >
          <div className="h-44 w-full overflow-hidden bg-stone-200 relative">
            <img
              src={image}
              alt={name}
              className="standard-image group-hover:scale-105 transition duration-300"
            />
            {category && (
              <span className="absolute top-2 right-2 bg-[#2a2520]/85 backdrop-blur-sm text-[#f5c09f] text-xs px-2 py-0.5 rounded-full">
                {category}
              </span>
            )}
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-lg text-ink group-hover:text-orange transition">
                {name}
              </h3>
              <span className="font-bold text-orange text-sm">{price} ETB</span>
            </div>
            <p className="text-muted text-xs line-clamp-2 leading-relaxed">
              {description}
            </p>
          </div>
        </button>

        <button
          type="button"
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          onClick={(event) => {
            event.stopPropagation();
            toggleFavorite(dish);
          }}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-[#2a2520]/60 text-white backdrop-blur-sm transition hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-white'}`} />
        </button>
      </div>

      <div className="px-4 pb-4 pt-1">
        <button
          type="button"
          onClick={() => onAddToCart?.(dish)}
          className="w-full rounded-xl bg-orange py-2 text-xs font-semibold text-white transition hover:bg-orange-dark active:scale-95 focus:outline-none focus:ring-2 focus:ring-orange"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}