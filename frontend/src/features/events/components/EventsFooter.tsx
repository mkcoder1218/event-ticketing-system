import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

export function EventsFooter() {
  return (
    <footer className="bg-navy text-white border-t border-navy-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-brand-hover text-white flex items-center justify-center">
              <Ticket className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Eventra
            </span>
          </div>
          <p className="text-sm text-slate-300 max-w-sm">
            Ticketing infrastructure for cultural institutions, independent
            promoters, and live venues.
          </p>
        </div>

        <div className="md:col-span-3 flex flex-col gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Discover
          </span>
          <Link to="/" className="text-sm text-slate-200 hover:text-white">
            Featured Events
          </Link>
          <Link
            to="/events"
            className="text-sm text-slate-200 hover:text-white"
          >
            Browse Events
          </Link>
        </div>

        <div className="md:col-span-4 flex flex-col gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Account
          </span>
          <Link to="/login" className="text-sm text-slate-200 hover:text-white">
            Sign In
          </Link>
          <Link
            to="/register"
            className="text-sm text-slate-200 hover:text-white"
          >
            Create Attendee Account
          </Link>
        </div>
      </div>
    </footer>
  );
}
