import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/entities/auth/model/authStore';
import { hasRole } from '@/entities/auth/lib/roles';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';

export function RequireAuth() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === 'unknown') return <LoadingScreen />;

  if (status === 'guest') {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function RequireGuest() {
  const status = useAuthStore((s) => s.status);

  if (status === 'unknown') return <LoadingScreen />;

  if (status === 'authenticated') {
    return <Navigate to="/materials" replace />;
  }

  return <Outlet />;
}

export function RequireAdmin() {
  const status = useAuthStore((s) => s.status);
  const roles = useAuthStore((s) => s.roles);

  if (status === 'unknown') return <LoadingScreen />;

  if (status !== 'authenticated') return <Navigate to="/auth" replace />;

  if (!hasRole(roles, 'admin')) {
    return <Navigate to="/materials" replace />;
  }

  return <Outlet />;
}
