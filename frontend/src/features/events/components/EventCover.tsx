import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { Skeleton } from '../../../components/ui/Skeleton';
import { cn } from '../../../lib/utils';
import { getEventImageSources, type EventImageSize } from '../utils/eventImages';

interface EventCoverProps {
  src?: string;
  className?: string;
  eager?: boolean;
  size?: EventImageSize;
}

function CoverFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-surface-low text-ink-muted/40">
      <CalendarDays className="size-9" aria-hidden="true" />
    </div>
  );
}

function ProgressiveCover({ src, size, eager }: { src: string; size: EventImageSize; eager: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [useOriginal, setUseOriginal] = useState(false);
  const [failed, setFailed] = useState(false);
  const sources = getEventImageSources(src, size);

  if (failed) return <CoverFallback />;

  return (
    <>
      {!loaded && <Skeleton className="absolute inset-0 rounded-none" />}
      {sources.preview && (
        <img
          src={sources.preview}
          alt=""
          aria-hidden="true"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setPreviewLoaded(true)}
          className={cn('pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-xl transition-opacity duration-700', previewLoaded && !loaded ? 'opacity-100' : 'opacity-0')}
        />
      )}
      <img
        key={useOriginal ? 'original' : 'optimized'}
        src={useOriginal ? src : sources.source}
        srcSet={useOriginal ? undefined : sources.srcSet}
        sizes={useOriginal ? undefined : sources.sizes}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!useOriginal && sources.source !== src) {
            setUseOriginal(true);
            setLoaded(false);
          } else setFailed(true);
        }}
        data-slot="event-cover-image"
        data-loaded={loaded}
        className={cn('absolute inset-0 h-full w-full object-cover transition-[opacity,filter,scale] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]', loaded ? 'scale-100 opacity-100 blur-none' : 'scale-105 opacity-0 blur-lg')}
      />
    </>
  );
}

export function EventCover({ src, className, eager = false, size = 'card' }: EventCoverProps) {
  return (
    <div className={cn('relative overflow-hidden bg-surface-low', className)}>
      {src ? <ProgressiveCover key={src + ':' + size} src={src} size={size} eager={eager} /> : <CoverFallback />}
    </div>
  );
}
