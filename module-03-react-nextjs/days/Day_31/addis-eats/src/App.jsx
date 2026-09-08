import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import Layout from './Layout';
import DishDetail from './DishDetail';
import RequireAuth from './RequireAuth';
import { CartProvider, useCart } from './CartContext';
import { AuthProvider, useAuth } from './AuthContext';
import { MENU_ITEMS } from './data';

const CATEGORY_META = [
  {
    name: 'Traditional',
    description: 'Slow-simmered rich stews, berbere-infused favorites, and wholesome wat dishes.'
  },
  {
    name: 'Meat',
    description: 'Sizzling prime tibs, spiced kitfo, and fire-braised special cuts.'
  },
  {
    name: 'Vegan',
    description: 'Authentic fasting combos, hearty shiro tegamino, and fresh lentils.'
  }
];

function Home() {
  return (
    <div className="hero-section" style={{ padding: '2rem 0' }}>
      <h1 className="hero-title">Authentic Flavors, Delivered Across Addis</h1>
      <p className="hero-sub">Explore by category or browse the full collection of traditional and fasting plates.</p>
      
      <Link to="/menu" className="btn-primary" style={{ marginBottom: '2.5rem' }}>
        Explore All Dishes
      </Link>

      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, textAlign: 'left', marginBottom: '1rem', color: '#374151' }}>
        Browse by Category
      </h2>

      <div className="category-grid">
        {CATEGORY_META.map((cat) => (
          <Link
            key={cat.name}
            to={`/menu?category=${cat.name}`}
            className="category-card"
          >
            <div>
              <h3>{cat.name}</h3>
              <p>{cat.description}</p>
            </div>
            <span style={{ color: '#b45309', fontWeight: 600, fontSize: '0.875rem' }}>
              View {cat.name} &rarr;
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'All';
  const searchTerm = searchParams.get('search') || '';

  const categories = ['All', 'Traditional', 'Meat', 'Vegan'];

  const handleCategoryChange = (cat) => {
    const nextParams = new URLSearchParams(searchParams);
    if (cat === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', cat);
    }
    setSearchParams(nextParams);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set('search', value);
    } else {
      nextParams.delete('search');
    }
    setSearchParams(nextParams);
  };

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory =
      activeCategory === 'All' ||
      item.category.toLowerCase() === activeCategory.toLowerCase();

    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <div className="search-container">
        <input
          type="text"
          placeholder="Search dishes by name or description (e.g. Shiro, Tibs)..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="search-input"
        />
      </div>

      <div className="filter-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`tab-btn ${activeCategory.toLowerCase() === cat.toLowerCase() ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280' }}>
          <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>No dishes found matching your criteria.</p>
          <button
            onClick={() => setSearchParams({})}
            className="btn-logout"
            style={{ marginTop: '0.75rem', padding: '0.4rem 0.8rem', cursor: 'pointer' }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="menu-grid">
          {filteredItems.map((dish) => (
            <div key={dish.id} className="dish-card">
              <div>
                <Link to={`/menu/${dish.id}`} style={{ fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                  {dish.name}
                </Link>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {dish.category} • {dish.price} ETB
                </div>
              </div>
              <Link to={`/menu/${dish.id}`} style={{ color: '#b45309', fontSize: '0.875rem', fontWeight: 600 }}>
                Details &rarr;
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Cart() {
  const { cart } = useCart();
  const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  return (
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>Your Cart</h2>
      {cart.length === 0 ? (
        <p style={{ color: '#6b7280' }}>Your cart is empty.</p>
      ) : (
        <div>
          {cart.map((item) => (
            <div key={item.id} className="cart-item-row">
              <span>{item.name} x {item.qty}</span>
              <span>{item.price * item.qty} ETB</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', marginTop: '1rem' }}>
            <span>Total:</span>
            <span>{total} ETB</span>
          </div>
          <Link to="/checkout" className="btn-success" style={{ display: 'block', textAlign: 'center', marginTop: '1.25rem' }}>
            Proceed to Checkout
          </Link>
        </div>
      )}
    </div>
  );
}

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleSignIn = () => {
    login({ name: 'Abebe Bikila', email: 'abebe@example.com' });
    navigate(from, { replace: true });
  };

  return (
    <div style={{ maxWidth: 360, margin: '2rem auto', textAlign: 'center' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Sign In</h2>
      <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
        Sign in to complete your order.
      </p>
      <button onClick={handleSignIn} className="btn-primary btn-full">
        Sign In with Test Account
      </button>
    </div>
  );
}

function Checkout() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);

  if (completed) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#16a34a', marginBottom: '0.5rem' }}>
          Order Confirmed!
        </h2>
        <p style={{ color: '#4b5563', marginBottom: '1rem' }}>Delivering to {user?.name}.</p>
        <Link to="/menu" style={{ color: '#b45309', textDecoration: 'underline' }}>Order something else</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 450, margin: '0 auto' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Checkout</h2>
      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
        Signed in as: <strong>{user?.email}</strong>
      </p>
      <p style={{ marginBottom: '1.25rem' }}>Items: {cart.length} unique dish(es)</p>
      <button
        onClick={() => {
          clearCart();
          setCompleted(true);
        }}
        className="btn-success"
      >
        Place Order
      </button>
    </div>
  );
}

function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
      <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#dc2626', marginBottom: '0.5rem' }}>404 - Not Found</h2>
      <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>The screen you are looking for does not exist.</p>
      <Link to="/" style={{ color: '#b45309', fontWeight: 600, textDecoration: 'underline' }}>Return Home</Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="menu" element={<Menu />} />
              <Route path="menu/:id" element={<DishDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="login" element={<Login />} />
              <Route
                path="checkout"
                element={
                  <RequireAuth>
                    <Checkout />
                  </RequireAuth>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}