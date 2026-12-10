import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { AuthBackdrop } from './components/AuthBackdrop.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { EventsPage } from './pages/EventsPage.jsx';
import { MyBookingsPage } from './pages/MyBookingsPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';

function AppRoutes() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  const defaultRoute = isAdmin ? '/admin' : '/events';

  return (
    <AuthBackdrop fullHeight>
      <div
        className={`min-h-screen text-slate-900 ${
          isAuthenticated ? 'lg:flex' : ''
        }`}
      >
        <Navbar />
        <div
          key={location.pathname}
          className={`animate-page-enter ${isAuthenticated ? 'flex-1 min-w-0' : ''}`}
        >
          <Routes location={location}>
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to={defaultRoute} replace /> : <LoginPage />}
          />
          <Route
            path="/register"
            element={isAuthenticated ? <Navigate to={defaultRoute} replace /> : <RegisterPage />}
          />
          <Route
            path="/events"
            element={
              <ProtectedRoute>
                <EventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={<Navigate to={isAuthenticated ? defaultRoute : '/login'} replace />}
          />
          </Routes>
        </div>
      </div>
    </AuthBackdrop>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
