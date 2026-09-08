import { NavLink, Outlet } from 'react-router-dom';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';

export default function Layout() {
  const { cart } = useCart();
  const { user, logout } = useAuth();

  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const getNavLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`;

  return (
    <div className="page-wrapper">
      <header className="site-header">
        <div className="header-container">
          <NavLink to="/" className="brand-logo">
            Addis Eats
          </NavLink>

          <nav className="nav-links">
            <NavLink to="/" end className={getNavLinkClass}>
              Home
            </NavLink>
            <NavLink to="/menu" className={getNavLinkClass}>
              Menu
            </NavLink>
            <NavLink to="/cart" className={getNavLinkClass}>
              Cart ({totalCount})
            </NavLink>

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#4b5563' }}>{user.name}</span>
                <button onClick={logout} className="btn-logout">
                  Logout
                </button>
              </div>
            ) : (
              <NavLink to="/login" className={getNavLinkClass}>
                Sign In
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        &copy; {new Date().getFullYear()} Addis Eats. All rights reserved.
      </footer>
    </div>
  );
}