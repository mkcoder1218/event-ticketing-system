import { LogOut, Menu, Ticket, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../auth/hooks/useAuth';
import { getRoleHomeRoute } from '../../auth/utils/roles';

export function EventsNavbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = [
    { to: '/', label: 'Discover', end: true },
    { to: '/events', label: 'Browse events', end: false },
    ...(isAuthenticated && user ? [{ to: getRoleHomeRoute(user.role), label: 'My workspace', end: false }] : []),
  ];

  function closeMenu() {
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-card">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" onClick={closeMenu} className="flex shrink-0 items-center gap-2.5 text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight">Event SHU</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `border-b-2 py-5 text-sm font-medium ${isActive ? 'border-brand text-brand' : 'border-transparent text-ink-muted hover:text-ink'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <>
              <span className="text-sm font-medium text-ink">{user.username}</span>
              <Button variant="outline" onClick={logout} leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}>Log out</Button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-medium text-ink hover:text-brand">Sign in</Link>
              <Link to="/register" className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover">Create account</Link>
            </>
          )}
        </div>
        <Button variant="ghost" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>
      {mobileOpen ? (
        <nav aria-label="Mobile" className="space-y-2 border-t border-outline-variant px-4 py-4 md:hidden">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} onClick={closeMenu} className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-surface-low'}`}>{label}</NavLink>
          ))}
          {isAuthenticated && user ? (
            <Button variant="outline" onClick={() => { closeMenu(); logout(); }}>Log out</Button>
          ) : (
            <div className="flex gap-3 border-t border-outline-variant pt-3">
              <Link to="/login" onClick={closeMenu} className="flex-1 rounded-lg border border-outline-variant px-4 py-2.5 text-center text-sm font-medium text-ink">Sign in</Link>
              <Link to="/register" onClick={closeMenu} className="flex-1 rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white">Create account</Link>
            </div>
          )}
        </nav>
      ) : null}
    </header>
  );
}
