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
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-600 text-white'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={isAuthenticated ? '/events' : '/login'} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/25">
            EP
          </span>
          <span className="text-lg font-bold tracking-tight text-white">EventPulse</span>
        </Link>

        {isAuthenticated ? (
          <nav className="flex items-center gap-2 sm:gap-3">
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
            <div className="hidden sm:flex items-center gap-2 border-l border-slate-800 pl-3 ml-1">
              <span className="text-xs text-slate-400">
                {user?.name}{' '}
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                  {user?.role}
                </span>
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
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
