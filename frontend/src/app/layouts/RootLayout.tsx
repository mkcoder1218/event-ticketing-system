import { LogOut, Ticket } from 'lucide-react';
import { Outlet } from 'react-router-dom';

import { useAuth } from '../../features/auth/hooks/useAuth';

const ROLE_LABELS: Record<string, string> = {
  attendee: 'Attendee',
  organizer: 'Organizer',
  door_staff: 'Door Staff',
};

export function RootLayout() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      {isAuthenticated && user ? (
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <Ticket className="h-5 w-5" aria-hidden="true" />
              <span>Event Ticketing System</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-slate-800">
                  {user.username}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  {ROLE_LABELS[user.role] ?? user.role}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </header>
      ) : null}

      <Outlet />
    </div>
  );
}
