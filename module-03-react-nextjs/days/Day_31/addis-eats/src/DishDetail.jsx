import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MENU_ITEMS } from './data';
import { useCart } from './CartContext';

export default function DishDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const dish = MENU_ITEMS.find((item) => item.id === id);

  if (!dish) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dish Not Found</h2>
        <p style={{ color: '#6b7280', margin: '0.5rem 0 1rem' }}>
          No menu item matches the id <code>"{id}"</code>.
        </p>
        <Link to="/menu" style={{ color: '#b45309', fontWeight: 600, textDecoration: 'underline' }}>
          &larr; Back to Menu
        </Link>
      </div>
    );
  }

  const handleAdd = () => {
    addToCart(dish);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="card-detail">
      <Link to="/menu" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', display: 'inline-block', marginBottom: '1rem' }}>
        &larr; Back to Menu
      </Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>{dish.name}</h1>
        <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#b45309' }}>{dish.price} ETB</span>
      </div>
      <span className="badge">{dish.category}</span>
      <p style={{ color: '#374151', lineHeight: 1.6, margin: '1rem 0 1.5rem' }}>{dish.description}</p>

      <button
        onClick={handleAdd}
        className={added ? 'btn-success' : 'btn-primary btn-full'}
      >
        {added ? 'Added to Cart!' : 'Add to Cart'}
      </button>
    </div>
  );
}