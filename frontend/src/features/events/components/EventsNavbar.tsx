import { LogOut, Menu, Ticket, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

import { useAuth } from '../../auth/hooks/useAuth';
import { getRoleHomeRoute } from '../../auth/utils/roles';

const ROLE_LABELS: Record<string, string> = {
  attendee: 'Attendee',
  organizer: 'Organizer',
  door_staff: 'Door Staff',
};

export function EventsNavbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'text-sm font-medium text-white border-b-2 border-violet-300 py-5'
      : 'text-sm font-medium text-slate-300 hover:text-white py-5 transition-colors duration-120';

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'block rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white'
      : 'block rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white';

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d1020] text-white shadow-[0_8px_30px_rgba(13,16,32,0.12)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-brand text-white shadow-lg shadow-violet-950/40">
              <Ticket className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-[-0.03em]">Event SHU</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Discover
            </NavLink>
            <NavLink to="/events" className={navLinkClass}>
              Browse Events
            </NavLink>
            {isAuthenticated && user && user.role !== 'attendee' ? (
              <NavLink
                to={getRoleHomeRoute(user.role)}
                className={navLinkClass}
              >
                {user.role === 'organizer'
                  ? 'Organizer Workspace'
                  : 'Door Staff Console'}
              </NavLink>
            ) : null}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-white">{user.username}</span>
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                  {ROLE_LABELS[user.role] ?? user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors duration-120 hover:bg-white/15 hover:text-white"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition-colors duration-120 hover:bg-white/10 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#17152e] transition-colors duration-120 hover:bg-violet-100"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/10 p-2 text-white hover:bg-white/15 md:hidden"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen ? (
        <div className="space-y-3 border-t border-white/10 bg-[#101426] px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="space-y-1">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={mobileNavLinkClass}
            >
              Discover
            </NavLink>
            <NavLink
              to="/events"
              onClick={() => setMobileOpen(false)}
              className={mobileNavLinkClass}
            >
              Browse Events
            </NavLink>
            {isAuthenticated && user && user.role !== 'attendee' ? (
              <NavLink
                to={getRoleHomeRoute(user.role)}
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                {user.role === 'organizer'
                  ? 'Organizer Workspace'
                  : 'Door Staff Console'}
              </NavLink>
            ) : null}
          </nav>

          <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-white">{user.username}</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                    {ROLE_LABELS[user.role] ?? user.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <div className="flex w-full items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-lg border border-white/15 px-4 py-2 text-center text-sm font-medium text-white hover:bg-white/10"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-white px-4 py-2 text-center text-sm font-semibold text-[#17152e] hover:bg-violet-100"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
