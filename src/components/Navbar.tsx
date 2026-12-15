import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import Button from './Button';

export default function Navbar() {
  // Local state: only the navbar cares whether the mobile menu is open.
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const email = useAuthStore((state) => state.session?.email);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useToastStore((state) => state.showToast);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    navigate('/login', { replace: true });
    logout();
    showToast('You have been logged out.');
  };

  return (
    <nav className="navbar" aria-label="Main">
      <button
        type="button"
        className="navbar__toggle"
        aria-expanded={menuOpen}
        aria-controls="main-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? 'Close menu' : 'Menu'}
      </button>

      <ul id="main-menu" className={`navbar__list${menuOpen ? ' is-open' : ''}`}>
        <li>
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/books" end onClick={closeMenu}>
            Catalogue
          </NavLink>
        </li>
        {isAuthenticated ? (
          <>
            <li>
              <NavLink to="/books/new" onClick={closeMenu}>
                Add a book
              </NavLink>
            </li>
            <li className="navbar__user">
              <span className="navbar__email">Signed in as {email}</span>
              <Button variant="secondary" onClick={handleLogout}>
                Log out
              </Button>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" onClick={closeMenu}>
              Log in
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}
