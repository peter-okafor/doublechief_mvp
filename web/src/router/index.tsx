import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

export function ProtectedRoute() {
  const token = useSelector((s: RootState) => s.auth.accessToken);
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

export function PublicRoute() {
  const token = useSelector((s: RootState) => s.auth.accessToken);
  return token ? <Navigate to="/" replace /> : <Outlet />;
}
