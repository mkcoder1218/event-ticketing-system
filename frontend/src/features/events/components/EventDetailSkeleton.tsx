import { Card, CardContent } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';

export function EventDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading event details" aria-busy="true" className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-3/4" />
        <Card><CardContent className="grid grid-cols-2 gap-5 p-5">
          {Array.from({ length: 2 }, (_, index) => <div key={index} className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-2/3" /></div>)}
        </CardContent></Card>
        <Skeleton className="h-5 w-36" />
        <div className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-2/3" /></div>
      </div>
      <Card className="h-fit lg:col-span-5">
        <CardContent className="space-y-5 p-6">
          <div className="flex justify-between gap-4"><Skeleton className="h-8 w-32" /><Skeleton className="h-7 w-24 rounded-full" /></div>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-11 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
