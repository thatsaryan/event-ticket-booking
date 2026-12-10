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

  const navItems = [
    { to: '/events', label: 'Events' },
    { to: '/bookings', label: 'My Bookings' },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  const sideLinkClass = (path) =>
    `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98] ${
      location.pathname === path
        ? 'bg-slate-900 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  if (!isAuthenticated) {
    return (
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/login" className="group flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-wider text-white transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3">
              EP
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">EventPulse</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                location.pathname === '/login'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                location.pathname === '/register'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Register
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-slate-200/80 lg:bg-white lg:sticky lg:top-0 lg:h-screen lg:p-5">
        <div>
          <Link to="/events" className="group flex items-center gap-2.5 px-2 pb-6 border-b border-slate-100">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold tracking-wider text-white transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3">
              EP
            </span>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900">
                EventPulse
              </span>
              <span className="block text-[11px] font-medium text-slate-400">Ticket Platform</span>
            </div>
          </Link>

          <nav className="mt-6 space-y-1.5" aria-label="Sidebar Navigation">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to} className={sideLinkClass(item.to)}>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="truncate text-xs text-slate-500">{user?.email}</span>
              <span className="ml-2 shrink-0 rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                {user?.role}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link
            to="/events"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-wider text-white">
              EP
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">EventPulse</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 active:scale-95 transition"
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
        </div>

        {menuOpen && (
          <nav className="animate-banner-enter border-t border-slate-200/80 bg-white px-4 py-3 space-y-1.5 shadow-sm">
            <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">{user?.name}</span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                {user?.role}
              </span>
            </div>
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={sideLinkClass(item.to)}
              >
                <span>{item.label}</span>
              </Link>
            ))}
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
    </>
  );
}
