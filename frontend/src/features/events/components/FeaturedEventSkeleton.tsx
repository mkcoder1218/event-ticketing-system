import { Skeleton } from '../../../components/ui/Skeleton';

export function FeaturedEventSkeleton() {
  return (
    <section data-motion-region role="status" aria-label="Loading featured event" aria-busy="true" className="grid overflow-hidden rounded-xl bg-navy md:grid-cols-2">
      <div className="flex flex-col justify-center gap-3 p-6 sm:p-7 lg:p-8">
        <Skeleton className="h-3.5 w-28 bg-white/15" />
        <Skeleton className="h-8 w-3/4 bg-white/15" />
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-full bg-white/15" />
          <Skeleton className="h-3.5 w-4/5 bg-white/15" />
        </div>
        <Skeleton className="h-3.5 w-36 bg-white/15" />
        <Skeleton className="h-3.5 w-44 bg-white/15" />
        <div className="mt-2 flex items-center gap-4">
          <Skeleton className="h-10 w-28 bg-white/20" />
          <Skeleton className="h-4 w-20 bg-white/15" />
        </div>
      </div>
      <Skeleton className="min-h-48 rounded-none bg-navy-soft md:min-h-64" />
    </section>
  );
}
