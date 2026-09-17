import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Star, Clock, Plus, Minus, Share2 } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { formatETB } from '../utils/formatCurrency';

export default function DishDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dish, setDish] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [spiceOption, setSpiceOption] = useState('Medium Hot (Standard)');

  const addItem = useCartStore((state) => state.addItem);
  const { isFavorite, toggleFavorite } = useFavoritesStore();

  useEffect(() => {
    fetch('/menu-data.json')
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((d) => d.id === id);
        setDish(found || data[0]);
      });
  }, [id]);

  if (!dish) return <div className="p-6 text-center text-xs">Loading Dish Details...</div>;

  const favoriteActive = isFavorite(dish.id);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(dish, { spice: spiceOption });
    }
    navigate('/cart');
  };

  return (
    <div className="pb-28 max-w-md mx-auto bg-white min-h-screen">
      <div className="relative h-72 w-full bg-cream">
        <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="w-9 h-9 grid place-items-center rounded-full bg-black/40 backdrop-blur-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Share"
              className="w-9 h-9 grid place-items-center rounded-full bg-black/40 backdrop-blur-md"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Favorite"
              onClick={() => toggleFavorite(dish)}
              className="w-9 h-9 grid place-items-center rounded-full bg-black/40 backdrop-blur-md"
            >
              <Heart className={`w-4 h-4 ${favoriteActive ? 'fill-orange text-orange' : ''}`} />
            </button>
          </div>
        </div>

        <span className="absolute bottom-4 left-4 bg-white/95 text-ink text-[11px] font-black px-3 py-1 rounded-full shadow">
          Sizzling Specialty
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-black text-ink">{dish.name}</h1>
            <span className="text-xs font-semibold text-muted tracking-wide">{dish.category}</span>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase text-muted font-bold">Price</div>
            <div className="text-lg font-black text-orange">{formatETB(dish.price)}</div>
          </div>
        </div>

        <p className="text-xs text-muted leading-relaxed">{dish.description}</p>

        <div className="flex items-center gap-4 text-xs font-bold text-muted bg-cream/60 p-3 rounded-2xl">
          <span className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-gold fill-gold" /> {dish.rating} ({dish.reviewCount})
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-orange" /> {dish.prepTime}
          </span>
          <span>• Fresh Daily</span>
        </div>

        <div className="pt-2">
          <h2 className="text-xs font-black text-ink uppercase tracking-wider mb-2.5">
            Spice Level <span className="text-orange">*Required</span>
          </h2>
          <div className="space-y-2">
            {[
              { title: 'Mild', desc: 'Gentle garlic butter aroma, zero burn' },
              { title: 'Medium Hot (Standard)', desc: 'Traditional red pepper warmth with chillies' },
              { title: 'Extra Hot', desc: 'Fiery spiced dust for bold taste' }
            ].map((opt) => (
              <label
                key={opt.title}
                className={`flex items-center justify-between p-3 rounded-2xl border text-xs cursor-pointer transition ${
                  spiceOption === opt.title
                    ? 'border-orange bg-orange/5 font-bold'
                    : 'border-brandBorder bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="spice"
                    checked={spiceOption === opt.title}
                    onChange={() => setSpiceOption(opt.title)}
                    className="accent-orange"
                  />
                  <div>
                    <div className="text-ink font-bold">{opt.title}</div>
                    <div className="text-[10px] text-muted font-normal">{opt.desc}</div>
                  </div>
                </div>
                <span className="text-[10px] text-muted">Included</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-brandBorder p-4 z-40">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <div className="flex items-center gap-3 bg-cream px-3 py-2 rounded-2xl">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-7 h-7 rounded-xl bg-white text-ink grid place-items-center shadow font-bold text-xs"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-black text-xs w-4 text-center">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-7 h-7 rounded-xl bg-white text-ink grid place-items-center shadow font-bold text-xs"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 bg-orange text-white font-extrabold text-xs py-3.5 rounded-2xl shadow-lg hover:bg-orange-dark active:scale-[0.98] transition flex items-center justify-center gap-2"
          >
            Add to Cart • {formatETB(dish.price * quantity)}
          </button>
        </div>
      </div>
    </div>
  );
}