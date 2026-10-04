import { useNavigate, useParams } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { MENU_ITEMS } from '../data/menuData';
import { navigateSafely } from '../utils/navigateSafely';

export default function DishDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const dish = MENU_ITEMS.find((item) => item.id === id);

  if (!dish) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-neutral-400">No dish selected.</p>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="px-4 py-2 bg-amber-500 text-black text-sm font-semibold rounded-lg"
        >
          Return to Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => navigate('/menu')}
        className="inline-flex items-center text-sm text-neutral-400 hover:text-white transition"
      >
        &larr; Back to Menu
      </button>

      <div className="bg-neutral-800 rounded-2xl overflow-hidden border border-neutral-700/60 shadow-xl">
        <div className="h-64 sm:h-80 w-full overflow-hidden bg-neutral-700">
          <img
            src={dish.image}
            alt={dish.name}
            className="standard-image"
          />
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{dish.name}</h1>
            <span className="text-xl font-bold text-amber-400">{dish.price} ETB</span>
          </div>

          <p className="text-neutral-300 leading-relaxed text-sm sm:text-base">
            {dish.description}
          </p>

          <div className="pt-4 border-t border-neutral-700">
            <button
              type="button"
              onClick={() => {
                addItem(dish, { spice: 'Standard' });
                navigateSafely(navigate, '/cart');
              }}
              className="w-full rounded-xl bg-orange py-3 font-bold text-white shadow-lg transition hover:bg-orange-dark active:scale-95"
            >
              Add to Cart • {dish.price} ETB
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}