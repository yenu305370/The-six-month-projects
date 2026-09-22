import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DishCard from '../components/DishCard';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';

export default function FavoritesScreen() {
  const navigate = useNavigate();
  const favorites = useFavoritesStore((state) => state.favorites);
  const addItem = useCartStore((state) => state.addItem);

  const handleSelectDish = (dish) => navigate(`/menu/${dish.id}`);
  const handleAddToCart = (dish) => {
    addItem(dish, { spice: 'Standard' });
    navigate('/cart');
  };

  if (favorites.length === 0) {
    return (
      <div className="py-20 text-center space-y-2">
        <Heart className="w-12 h-12 text-muted mx-auto" />
        <h2 className="text-sm font-black text-ink">No saved favorites</h2>
        <p className="text-xs text-muted">Heart your favorite dishes on the menu to quickly find them here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      <h1 className="text-lg font-black text-ink">My Favorites</h1>
      <div className="grid grid-cols-2 gap-3">
        {favorites.map((dish) => (
          <DishCard
            key={dish.id}
            dish={dish}
            onSelectDish={handleSelectDish}
            onAddToCart={handleAddToCart}
          />
        ))}
      </div>
    </div>
  );
}