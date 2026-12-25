import { RouteMotion } from '../../../components/motion/RouteMotion';
import { Loader2 } from 'lucide-react';
import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { getRoleHomeRoute } from '../utils/roles';

export function PublicOnlyRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }

  return <RouteMotion><Outlet /></RouteMotion>;
}
