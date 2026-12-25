import { Card, CardContent } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';

export function EventCardSkeleton() {
  return (
    <Card aria-hidden="true" className="h-full overflow-hidden">
      <Skeleton className="aspect-video w-full rounded-none" />
      <CardContent className="flex flex-col gap-2.5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-12" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-outline-variant/70 pt-2.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="size-7 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}
