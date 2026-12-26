import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Clapperboard, LogOut, Search, Store, X } from 'lucide-react';
import { useAuth } from '../context/useAuth.js';
import BrandLogo from './BrandLogo.jsx';
import './Navbar.css';

export default function Navbar({
  theme = 'light',
  searchQuery = '',
  onSearchChange,
  showSearch = false,
}) {
  const { isAuthenticated, isPartner, account, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isDark = theme === 'dark';

  const displayName = account?.fullname || account?.name || 'Guest';
  const initial = displayName.charAt(0).toUpperCase();

  async function handleLogout() {
    await logout();
    navigate(isPartner ? '/partner/login' : '/user/login');
  }

  return (
    <header className={`navbar ${isDark ? 'navbar--dark' : ''}`}>
      <div className="navbar__left">
        <Link to={isPartner ? '/partner/dashboard' : '/'} className="navbar__brand">
          <BrandLogo variant={isDark ? 'dark' : 'light'} />
        </Link>

        <Link
          to="/"
          className={`navbar__nav-link ${location.pathname === '/' ? 'is-active' : ''}`}
        >
          <Clapperboard size={16} />
          <span className="navbar__btn-label-mobile-hide">Reels</span>
        </Link>

        {isPartner && (
          <Link
            to="/partner/dashboard"
            className={`navbar__nav-link ${
              location.pathname === '/partner/dashboard' ? 'is-active' : ''
            }`}
          >
            <Store size={16} />
            <span className="navbar__btn-label-mobile-hide">Studio</span>
          </Link>
        )}
      </div>

      {showSearch && (
        <div className="navbar__search">
          <Search size={16} className="navbar__search-icon" />
          <input
            type="text"
            className="navbar__search-input"
            placeholder="Search dishes, reels, or kitchens..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            aria-label="Search food reels"
          />
          {searchQuery && (
            <button
              type="button"
              className="navbar__search-clear"
              onClick={() => onSearchChange?.('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}

      <div className="navbar__right">
        {isAuthenticated ? (
          <>
            <div className="navbar__account" title={account?.email || displayName}>
              <span className="navbar__avatar">{initial}</span>
              <span className="navbar__account-meta">
                <span className="navbar__account-name">{displayName}</span>
                <span className="navbar__account-role">
                  {isPartner ? 'Food Partner' : 'Foodie'}
                </span>
              </span>
            </div>
            <button
              type="button"
              className="navbar__btn navbar__btn--ghost"
              onClick={handleLogout}
              title="Log out"
            >
              <LogOut size={15} />
              <span className="navbar__btn-label-mobile-hide">Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/partner/login" className="navbar__btn navbar__btn--ghost">
              <Store size={15} />
              <span className="navbar__btn-label-mobile-hide">Partner</span>
            </Link>
            <Link to="/user/login" className="navbar__btn navbar__btn--primary">
              Sign In
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
