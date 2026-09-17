import { Link, useOutletContext } from 'react-router-dom';

export default function DishCard({ dish, onAddToCart }) {
  // Gracefully read dark mode from Outlet context if present
  const context = useOutletContext();
  const isDarkMode = context?.isDarkMode ?? false;

  const {
    id,
    name,
    category,
    price,
    description,
    image,
    spicyLevel = 'Medium',
    heroTag = 'Traditional'
  } = dish;

  return (
    <div
      className={`rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col group hover:shadow-md ${
        isDarkMode
          ? 'bg-[#18211e] border-white/10 text-cream'
          : 'bg-white border-brandBorder text-ink'
      }`}
    >
      {/* Dish Image + Badges */}
      <Link to={`/menu/${id}`} className="relative h-44 w-full overflow-hidden block bg-cream-dark">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Hero Tag (e.g. Signature, Vegetarian) */}
        {heroTag && (
          <span className="absolute top-3 left-3 bg-ink/80 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            {heroTag}
          </span>
        )}

        {/* Price Tag Overlay */}
        <span
          className={`absolute bottom-3 right-3 backdrop-blur-md text-xs font-black px-2.5 py-1 rounded-xl shadow-sm ${
            isDarkMode
              ? 'bg-[#18211e]/90 text-gold border border-white/10'
              : 'bg-white/90 text-ink'
          }`}
        >
          ETB {Number(price).toFixed(2)}
        </span>
      </Link>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/menu/${id}`}
              className="font-extrabold text-base leading-snug hover:text-orange transition-colors"
            >
              {name}
            </Link>
            <span className="text-[11px] font-bold text-orange shrink-0">
              🌶️ {spicyLevel}
            </span>
          </div>

          <p className="text-xs text-muted mt-1.5 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Card Footer: Category & Add Action */}
        <div
          className={`flex items-center justify-between pt-3 border-t transition-colors ${
            isDarkMode ? 'border-white/10' : 'border-brandBorder'
          }`}
        >
          <span className="text-xs font-semibold text-muted">
            {category}
          </span>

          <button
            type="button"
            onClick={() => onAddToCart && onAddToCart(dish)}
            className="px-3.5 py-1.5 rounded-xl bg-orange hover:bg-orange-dark text-white text-xs font-bold transition shadow-sm active:scale-95 flex items-center gap-1"
          >
            <span>+</span> Add
          </button>
        </div>
      </div>
    </div>
  );
}