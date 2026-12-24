import type { UserRole } from '../types';

export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  attendee: '/attendee/events',
  organizer: '/organizer/dashboard',
  door_staff: '/door-staff/check-in',
};

const ROLE_ROUTE_PREFIXES: Record<UserRole, string> = {
  attendee: '/attendee',
  organizer: '/organizer',
  door_staff: '/door-staff',
};

export function getRoleHomeRoute(role: UserRole): string {
  return ROLE_HOME_ROUTES[role];
}

export function isPathAllowedForRole(
  pathname: string,
  role: UserRole,
): boolean {
  const prefix = ROLE_ROUTE_PREFIXES[role];
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}
