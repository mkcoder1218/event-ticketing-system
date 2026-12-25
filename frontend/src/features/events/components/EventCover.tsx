import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { Skeleton } from '../../../components/ui/Skeleton';
import { cn } from '../../../lib/utils';

interface EventCoverProps {
  src?: string;
  className?: string;
  eager?: boolean;
}

export function EventCover({ src, className, eager = false }: EventCoverProps) {
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const hasImage = Boolean(src && src !== failedSrc);
  const loaded = src === loadedSrc;

  return (
    <div className={cn('relative overflow-hidden bg-surface-low', className)}>
      {hasImage ? (
        <>
          {!loaded && <Skeleton className="absolute inset-0 rounded-none" />}
          <img
            key={src}
            src={src}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className={cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-500', loaded ? 'opacity-100' : 'opacity-0')}
          />
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-ink-muted/40">
          <CalendarDays className="size-9" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
