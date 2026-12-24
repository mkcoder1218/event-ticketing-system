import { Loader2 } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { RootLayout } from '../layouts/RootLayout';
import { ProtectedRoute } from '../../features/auth/components/ProtectedRoute';
import { PublicOnlyRoute } from '../../features/auth/components/PublicOnlyRoute';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { getRoleHomeRoute } from '../../features/auth/utils/roles';

function HomeRedirect() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Restoring session...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }

  return <Navigate to="/login" replace />;
}

interface RolePlaceholderPageProps {
  title: string;
  description: string;
}

function RolePlaceholderPage({
  title,
  description,
}: RolePlaceholderPageProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
      </div>
    </main>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomeRedirect />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['attendee']} />}>
          <Route
            path="/attendee/events"
            element={
              <RolePlaceholderPage
                title="Attendee Events"
                description="Placeholder for the Attendee events browsing page."
              />
            }
          />
          <Route
            path="/attendee/*"
            element={<Navigate to="/attendee/events" replace />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['organizer']} />}>
          <Route
            path="/organizer/dashboard"
            element={
              <RolePlaceholderPage
                title="Organizer Dashboard"
                description="Placeholder for the Organizer event management dashboard."
              />
            }
          />
          <Route
            path="/organizer/*"
            element={<Navigate to="/organizer/dashboard" replace />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['door_staff']} />}>
          <Route
            path="/door-staff/check-in"
            element={
              <RolePlaceholderPage
                title="Door Staff Check-in"
                description="Placeholder for the Door Staff ticket check-in scanner."
              />
            }
          />
          <Route
            path="/door-staff/*"
            element={<Navigate to="/door-staff/check-in" replace />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
