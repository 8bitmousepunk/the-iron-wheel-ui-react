import { Navigate, Outlet } from 'react-router';
import { useAppSelector } from '../store';
export function RequireAuth() {
  const status = useAppSelector((state) => state.auth.status);
  if (status === 'checking') return <p role="status">Checking session…</p>;
  return status === 'signed-in' ? <Outlet /> : <Navigate to="/login" replace />;
}
