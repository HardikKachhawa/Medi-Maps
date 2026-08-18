import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import HomePage from '../pages/HomePage.jsx';
import MapPage from '../pages/MapPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import AdminPage from '../pages/AdminPage.jsx';
import useAuthStore from '../store/useAuthStore.js';
import { getMe } from '../api/auth.js';

// Runs once on app mount — checks stored token and populates auth state
function AuthInit() {
  const { setUser, clearUser, token, setInitialized } = useAuthStore();

  useEffect(() => {
    const storedToken = localStorage.getItem('mm_token');
    if (storedToken) {
      getMe()
        .then((res) => {
          const user = res?.data?.user || res?.user;
          if (user) setUser(user);
          else clearUser();
        })
        .catch(() => {
          // Token invalid / server down — clear it
          clearUser();
          localStorage.removeItem('mm_token');
        })
        .finally(() => {
          setInitialized();
        });
    } else {
      // No token — immediately mark as initialized
      setInitialized();
    }

    // Listen for unauthorized event dispatched by axios interceptor
    const handler = () => { clearUser(); };
    window.addEventListener('mm:unauthorized', handler);
    return () => window.removeEventListener('mm:unauthorized', handler);
  }, []);

  return null;
}

// Protected admin route — waits for auth to initialize before redirecting
function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, isInitialized } = useAuthStore();

  // Still waiting for getMe() to resolve — render nothing (prevents flash redirect)
  if (!isInitialized) return null;

  if (!isAuthenticated) return <Navigate to="/login?from=/admin" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <AuthInit />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/admin/*"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
