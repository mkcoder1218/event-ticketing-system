import type { PublicEvent } from '../types';
import { EventCard } from './EventCard';
import { EventCardSkeleton } from './EventCardSkeleton';

interface EventGridProps {
  events?: PublicEvent[];
  isLoading?: boolean;
}

export function EventGrid({ events = [], isLoading = false }: EventGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {isLoading
        ? Array.from({ length: 6 }, (_, index) => <EventCardSkeleton key={index} />)
        : events.map((event) => <EventCard key={event.id} event={event} />)}
    </div>
  );
}
