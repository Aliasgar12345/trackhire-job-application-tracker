import { Navigate, Outlet, useLocation } from 'react-router-dom';
import FullPageLoader from '../ui/FullPageLoader.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function ProtectedRoute() {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <FullPageLoader />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
