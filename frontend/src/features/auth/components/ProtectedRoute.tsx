import { Skeleton } from '../../../components/ui/Skeleton';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types';
import { getRoleHomeRoute } from '../utils/roles';

interface ProtectedRouteProps {
  allowedRoles: readonly UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div role="status" aria-label="Restoring session" aria-busy="true" className="flex min-h-screen bg-surface">
        <aside className="hidden w-64 shrink-0 space-y-4 border-r border-outline-variant bg-surface-card p-5 lg:block">
          <Skeleton className="h-9 w-36" />
          {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-10 w-full" />)}
        </aside>
        <div className="min-w-0 flex-1 space-y-6 p-6 sm:p-8">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-8 w-44" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-28 w-full" />)}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }

  return <Outlet />;
}
