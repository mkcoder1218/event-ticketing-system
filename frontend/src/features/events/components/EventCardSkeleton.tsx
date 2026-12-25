export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col bg-surface-card border border-outline-variant rounded-lg overflow-hidden shadow-xs animate-pulse"
    >
      <div className="aspect-[16/10] bg-slate-200" />
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-2.5">
          <div className="h-3.5 w-28 rounded bg-slate-200" />
          <div className="h-5 w-3/4 rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-2/3 rounded bg-slate-100" />
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
          <div className="h-3.5 w-32 rounded bg-slate-200" />
          <div className="h-4 w-20 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
