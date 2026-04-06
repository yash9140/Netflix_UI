import React, { useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import Home from './pages/Home';
import Search from './pages/Search';
import { LS_KEYS } from './utils/constants';

/**
 * Auth guard — checks localStorage for auth state.
 * Redirects to /login if not authenticated.
 */
function ProtectedRoute({ children }) {
  const auth = useMemo(() => {
    try {
      const stored = localStorage.getItem(LS_KEYS.AUTH);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, []);

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * Layout wrapper — renders Navbar once outside the animated route area
 * so it doesn't remount on search param changes.
 */
function AppLayout() {
  const location = useLocation();
  const isLogin = location.pathname === '/login';

  return (
    <>
      {/* Navbar rendered OUTSIDE AnimatePresence so it never re-mounts */}
      {!isLogin && (
        <ProtectedRoute>
          <Navbar />
        </ProtectedRoute>
      )}

      <AnimatePresence mode="wait">
        {/* Key only on pathname, NOT search params — prevents re-mount on ?q= changes */}
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/search"
            element={
              <ProtectedRoute>
                <Search />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
