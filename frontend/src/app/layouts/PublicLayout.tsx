import { RouteMotion } from '../../components/motion/RouteMotion';
import { Outlet } from 'react-router-dom';

import { EventsFooter } from '../../features/events/components/EventsFooter';
import { EventsNavbar } from '../../features/events/components/EventsNavbar';

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-surface text-ink antialiased flex flex-col">
      <EventsNavbar />
      <div className="flex-1 flex flex-col">
        <RouteMotion><Outlet /></RouteMotion>
      </div>
      <EventsFooter />
    </div>
  );
}
