import { Layers } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AuthenticatedLayout } from '../layouts/AuthenticatedLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { Badge } from '../../components/ui/Badge';
import { Card, CardContent } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { ProtectedRoute } from '../../features/auth/components/ProtectedRoute';
import { PublicOnlyRoute } from '../../features/auth/components/PublicOnlyRoute';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { BrowseEventsPage } from '../../features/events/pages/BrowseEventsPage';
import { EventDetailsPage } from '../../features/events/pages/EventDetailsPage';
import { EventDiscoveryPage } from '../../features/events/pages/EventDiscoveryPage';
import { CheckoutPage } from '../../features/purchases/pages/CheckoutPage';
import { MyTicketsPage } from '../../features/tickets/pages/MyTicketsPage';
import { TicketDetailPage } from '../../features/tickets/pages/TicketDetailPage';

interface RolePlaceholderPageProps {
  title: string;
  description: string;
  phaseLabel?: string;
}

function RolePlaceholderPage({
  title,
  description,
  phaseLabel = 'Upcoming Workflow',
}: RolePlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={<Badge variant="neutral">{phaseLabel}</Badge>}
      />
      <Card>
        <CardContent>
          <EmptyState
            icon={<Layers className="w-5 h-5" aria-hidden="true" />}
            title={`${title} is ready for workflow integration`}
            description="This workspace route is protected by role-based routing and uses the shared Eventra authenticated shell."
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<EventDiscoveryPage />} />
        <Route path="/events" element={<BrowseEventsPage />} />
        <Route path="/events/:slug" element={<EventDetailsPage />} />
      </Route>

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['attendee']} />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/attendee/events" element={<BrowseEventsPage />} />
          <Route path="/attendee/checkout" element={<CheckoutPage />} />
          <Route path="/attendee/tickets" element={<MyTicketsPage />} />
          <Route
            path="/attendee/tickets/:code"
            element={<TicketDetailPage />}
          />
          <Route
            path="/attendee/profile"
            element={
              <RolePlaceholderPage
                title="Attendee Profile"
                description="Review your attendee account details."
              />
            }
          />
          <Route
            path="/attendee/*"
            element={<Navigate to="/attendee/events" replace />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['organizer']} />}>
        <Route element={<AuthenticatedLayout />}>
          <Route
            path="/organizer/dashboard"
            element={
              <RolePlaceholderPage
                title="Organizer Dashboard"
                description="Overview of your published events and capacity."
              />
            }
          />
          <Route
            path="/organizer/events"
            element={
              <RolePlaceholderPage
                title="My Events"
                description="Manage draft, published, and cancelled events."
              />
            }
          />
          <Route
            path="/organizer/events/new"
            element={
              <RolePlaceholderPage
                title="Create Event"
                description="Create a new draft event for publication."
              />
            }
          />
          <Route
            path="/organizer/profile"
            element={
              <RolePlaceholderPage
                title="Organizer Profile"
                description="Review your organizer account details."
              />
            }
          />
          <Route
            path="/organizer/*"
            element={<Navigate to="/organizer/dashboard" replace />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['door_staff']} />}>
        <Route element={<AuthenticatedLayout />}>
          <Route
            path="/door-staff/check-in"
            element={
              <RolePlaceholderPage
                title="Door Staff Check-in"
                description="Validate ticket codes and record gate admissions."
              />
            }
          />
          <Route
            path="/door-staff/profile"
            element={
              <RolePlaceholderPage
                title="Door Staff Profile"
                description="Review your door staff account details."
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
