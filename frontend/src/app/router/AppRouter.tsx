import { Navigate, Route, Routes } from 'react-router-dom';

import { PublicLayout } from '../layouts/PublicLayout';
import { RootLayout } from '../layouts/RootLayout';
import { ProtectedRoute } from '../../features/auth/components/ProtectedRoute';
import { PublicOnlyRoute } from '../../features/auth/components/PublicOnlyRoute';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { BrowseEventsPage } from '../../features/events/pages/BrowseEventsPage';
import { EventDetailsPage } from '../../features/events/pages/EventDetailsPage';
import { EventDiscoveryPage } from '../../features/events/pages/EventDiscoveryPage';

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
      <Route element={<PublicLayout />}>
        <Route path="/" element={<EventDiscoveryPage />} />
        <Route path="/events" element={<BrowseEventsPage />} />
        <Route path="/events/:slug" element={<EventDetailsPage />} />

        <Route element={<ProtectedRoute allowedRoles={['attendee']} />}>
          <Route path="/attendee/events" element={<BrowseEventsPage />} />
          <Route
            path="/attendee/*"
            element={<Navigate to="/attendee/events" replace />}
          />
        </Route>
      </Route>

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<RootLayout />}>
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
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
