import './App.css';

const menuItems = [
  { id: 1, name: 'Doro Wat', price: 450 },
  { id: 2, name: 'Special Shiro', price: 200 },
  { id: 3, name: 'Tibs (Beef)', price: 400 },
  { id: 4, name: 'Beyaynetu', price: 250 },
  { id: 5, name: 'Kitfo', price: 500 }
];

export default function App() {
  return (
    <div className="app-container">
      <h1 className="title">Addis Eats Menu</h1>
      <main className="menu-list">
        {menuItems.map((dish) => (
          <div key={dish.id} className="dish-card">
            <h3>{dish.name}</h3>
            <span className="dish-price">{dish.price} ETB</span>
          </div>
        ))}
      </main>
    </div>
  );
}