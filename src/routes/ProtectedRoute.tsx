import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';

/** Wraps routes that need a signed-in user. Others are redirected to the login page. */
export default function ProtectedRoute() {
  const location = useLocation();
  const session = useAuthStore((state) => state.session);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  // A stored session with an expired token is cleared so it cannot be reused.
  useEffect(() => {
    if (session && !isAuthenticated) logout();
  }, [session, isAuthenticated, logout]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
