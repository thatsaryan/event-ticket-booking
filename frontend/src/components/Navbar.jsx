import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = (path) =>
    `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95 ${
      location.pathname === path
        ? 'bg-slate-900 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to={isAuthenticated ? '/events' : '/login'} className="group flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-wider text-white transition-all duration-200 group-hover:scale-105 group-hover:rotate-3 group-hover:bg-indigo-600">
            EP
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-700">
            EventPulse
          </span>
        </Link>

        {isAuthenticated ? (
          <nav className="flex items-center gap-1.5 sm:gap-2.5">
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
            <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 pl-3 ml-1">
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
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className={linkClass('/login')}>
              Login
            </Link>
            <Link to="/register" className={linkClass('/register')}>
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
