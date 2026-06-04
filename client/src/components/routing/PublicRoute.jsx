import { Navigate, Outlet } from 'react-router-dom';
import FullPageLoader from '../ui/FullPageLoader.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function PublicRoute() {
  const { user, initializing } = useAuth();

  if (initializing) return <FullPageLoader />;

  if (user) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
