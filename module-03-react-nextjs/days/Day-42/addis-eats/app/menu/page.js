'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

const categories = [
  { label: 'All', value: 'all' },
  { label: 'Traditional', value: 'traditional' },
  { label: 'Fasting', value: 'fasting' },
  { label: 'Starters', value: 'starter' },
  { label: 'Drinks', value: 'drink' },
  { label: 'Desserts', value: 'dessert' },
  { label: 'Combo', value: 'combo' },
];

const categoryLabels = Object.fromEntries(categories.map(({ label, value }) => [value, label]));

export default function MenuPage() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [hoveredItem, setHoveredItem] = useState(null);
  const [menuError, setMenuError] = useState('');

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const response = await fetch('/api/menu');
        if (!response.ok) throw new Error('Menu request failed');
        const data = await response.json();
        setMenuItems(data.items || []);
      } catch {
        setMenuError('Menu items could not be loaded. Please try again.');
      }
    };

    loadMenu();
  }, []);

  const visibleItems = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();

    return menuItems.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchTerm]);

  const handleAddToCart = (item) => {
    const existingCart = JSON.parse(localStorage.getItem('addis_cart') || '[]');
    const itemIndex = existingCart.findIndex((cartItem) => cartItem.name === item.name);

    if (itemIndex >= 0) {
      existingCart[itemIndex].quantity += 1;
    } else {
      existingCart.push({ name: item.name, quantity: 1, price: item.price });
    }

    localStorage.setItem('addis_cart', JSON.stringify(existingCart));
    router.push('/checkout');
  };

  return (
    <main style={{
      maxWidth: 1100,
      margin: '40px auto',
      padding: '0 20px 60px',
      fontFamily: 'Arial, sans-serif',
      color: '#1f2937',
      background: 'linear-gradient(180deg, #fffaf3 0%, #fff 100%)',
      borderRadius: 24,
    }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <p style={{
          margin: 0,
          color: '#f97316',
          fontWeight: 800,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          fontSize: 12,
        }}>
          Addis Eats
        </p>
        <h1 style={{ margin: '12px 0 8px', fontSize: '2.5rem', color: '#c2410c' }}>
          Today’s Menu
        </h1>
        <p style={{ margin: 0, fontSize: '1.05rem', color: '#7c2d12' }}>
          Discover today’s dishes and specials from Addis Eats.
        </p>
      </div>

      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}>
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search dishes, categories, or ingredients..."
          style={{
            width: '100%',
            maxWidth: 500,
            padding: '14px 18px',
            borderRadius: 12,
            border: '1px solid #fdba74',
            fontSize: '1rem',
            boxShadow: '0 4px 10px rgba(249,115,22,0.08)',
            outline: 'none',
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, marginTop: 20 }}>
        <aside
          style={{
            width: 220,
            background: 'linear-gradient(180deg, #7c2d12 0%, #c2410c 100%)',
            borderRadius: 18,
            padding: 18,
            position: 'sticky',
            top: 20,
            boxShadow: '0 12px 28px rgba(194, 65, 12, 0.24)',
          }}
        >
          <h3 style={{ margin: '0 0 16px', color: '#fff7ed', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Categories
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {categories.map((category) => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                style={{
                  border: selectedCategory === category.value ? '1px solid #fdba74' : '1px solid rgba(255,255,255,0.2)',
                  background: selectedCategory === category.value ? '#fed7aa' : 'rgba(255,255,255,0.06)',
                  color: selectedCategory === category.value ? '#7c2d12' : '#fff7ed',
                  padding: '12px 14px',
                  borderRadius: 12,
                  cursor: 'pointer',
                  fontWeight: 800,
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                  boxShadow: selectedCategory === category.value ? '0 6px 16px rgba(251,146,60,0.3)' : 'none',
                }}
                type="button"
              >
                {category.label}
              </button>
            ))}
          </div>
        </aside>

        <div style={{ flex: 1 }}>
          <div style={{ marginBottom: 16, color: '#7c2d12', fontWeight: 700 }}>
            Showing {visibleItems.length} result{visibleItems.length !== 1 ? 's' : ''}
          </div>

          {menuError && <p role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{menuError}</p>}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {visibleItems.map((item, index) => (
              <article
                key={item.id}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
                style={{
                  background: 'linear-gradient(180deg, #fff 0%, #fff7ed 100%)',
                  border: hoveredItem === item.id ? '1px solid #f97316' : '1px solid #fdba74',
                  borderRadius: 18,
                  padding: 18,
                  boxShadow: hoveredItem === item.id ? '0 14px 24px rgba(249,115,22,0.14)' : '0 8px 18px rgba(249,115,22,0.08)',
                  transform: hoveredItem === item.id ? 'translateY(-3px)' : 'translateY(0)',
                  transition: 'all 0.2s ease',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  loading={item.name === 'Shiro Wot' || index < 4 ? 'eager' : 'lazy'}
                  style={{
                    width: '100%',
                    height: 220,
                    objectFit: 'cover',
                    borderRadius: 14,
                    marginBottom: 16,
                    background: '#fed7aa',
                  }}
                />
                <a
                  href={item.imageSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-block', marginBottom: 12, color: '#7c2d12', fontSize: 12 }}
                >
                  Photo source and license
                </a>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      background: '#fed7aa',
                      color: '#9a4d13',
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '6px 10px',
                      borderRadius: 999,
                    }}
                  >
                    {item.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                  <span style={{ fontWeight: 800, color: '#ea580c' }}>ETB {item.price}</span>
                </div>

                <h2 style={{ margin: '0 0 8px', fontSize: '1.35rem', color: '#111827' }}>{item.name}</h2>
                <p style={{ margin: '0 0 12px', color: '#6b7280', fontWeight: 600 }}>{categoryLabels[item.category] || item.category}</p>
                <p style={{ margin: '0 0 16px', lineHeight: 1.6, color: '#374151' }}>{item.description}</p>

                <button
                  type="button"
                  onClick={() => handleAddToCart(item)}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                    color: '#fff',
                    padding: '12px 14px',
                    borderRadius: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 8px 18px rgba(249,115,22,0.22)',
                  }}
                >
                  Add to cart
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
