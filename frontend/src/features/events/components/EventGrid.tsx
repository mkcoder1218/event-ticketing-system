import { gsap } from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import type { PublicEvent } from '../types';
import { EventCard } from './EventCard';
import { EventCardSkeleton } from './EventCardSkeleton';

interface EventGridProps {
  events?: PublicEvent[];
  isLoading?: boolean;
}

export function EventGrid({ events = [], isLoading = false }: EventGridProps) {
  const grid = useRef<HTMLDivElement>(null);
  const eventKey = events.map((event) => event.id).join(',');

  useLayoutEffect(() => {
    if (!grid.current || isLoading || !eventKey) return;
    const media = gsap.matchMedia();
    const targets = Array.from(grid.current.children).slice(0, 12);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(targets, { opacity: 0, y: 8, filter: 'blur(4px)' }, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.32, stagger: 0.035,
        ease: 'power2.out', clearProps: 'opacity,transform,filter',
      });
    });
    return () => media.revert();
  }, [eventKey, isLoading]);

  return (
    <div ref={grid} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {isLoading
        ? Array.from({ length: 6 }, (_, index) => <EventCardSkeleton key={index} />)
        : events.map((event) => <EventCard key={event.id} event={event} />)}
    </div>
  );
}
