import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  const linkClass = (path) =>
    `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95 ${
      location.pathname === path
        ? 'bg-slate-900 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const mobileLinkClass = (path) =>
    `block w-full rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-slate-900 text-white'
        : 'text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to={isAuthenticated ? '/events' : '/login'}
          onClick={() => setMenuOpen(false)}
          className="group flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-wider text-white transition-all duration-200 group-hover:scale-105 group-hover:rotate-3 group-hover:bg-slate-800">
            EP
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-slate-700">
            EventPulse
          </span>
        </Link>

        {isAuthenticated ? (
          <>
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              <Link to="/events" className={linkClass('/events')}>
                Events
              </Link>
              <Link to="/bookings" className={linkClass('/bookings')}>
                My Bookings
              </Link>
              {isAdmin && (
                <Link to="/admin" className={linkClass('/admin')}>
                  Admin
                </Link>
              )}
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3 ml-1">
                <span className="text-xs font-medium text-slate-600">
                  {user?.name}{' '}
                  <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                    {user?.role}
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all duration-150"
              >
                Logout
              </button>
            </nav>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className="md:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 active:scale-95 transition"
            >
              {menuOpen ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link to="/login" className={linkClass('/login')}>
              Login
            </Link>
            <Link to="/register" className={linkClass('/register')}>
              Register
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Dropdown Menu */}
      {isAuthenticated && menuOpen && (
        <nav className="animate-banner-enter md:hidden border-t border-slate-200/80 bg-white px-4 py-3 space-y-1.5 shadow-sm">
          <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{user?.name}</span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
              {user?.role}
            </span>
          </div>
          <Link to="/events" onClick={() => setMenuOpen(false)} className={mobileLinkClass('/events')}>
            Events
          </Link>
          <Link to="/bookings" onClick={() => setMenuOpen(false)} className={mobileLinkClass('/bookings')}>
            My Bookings
          </Link>
          {isAdmin && (
            <Link to="/admin" onClick={() => setMenuOpen(false)} className={mobileLinkClass('/admin')}>
              Admin
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
          >
            Logout
          </button>
        </nav>
      )}
    </header>
  );
}
