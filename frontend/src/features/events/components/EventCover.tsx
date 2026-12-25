import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

interface EventCoverProps {
  src?: string;
  className?: string;
  eager?: boolean;
}

export function EventCover({ src, className = '', eager = false }: EventCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <div className={`relative overflow-hidden bg-surface-low ${className}`}>
      {src && src !== failedSrc ? (
        <img
          src={src}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-ink-muted/40">
          <CalendarDays className="h-12 w-12" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
