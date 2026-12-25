export type EventImageSize = 'card' | 'featured' | 'detail';

const IMAGE_LAYOUTS: Record<EventImageSize, { widths: readonly number[]; sizes: string; fallbackWidth: number }> = {
  card: {
    widths: [320, 480, 640, 800],
    sizes: '(min-width: 1280px) 298px, (min-width: 768px) 32vw, (min-width: 480px) 48vw, calc(100vw - 32px)',
    fallbackWidth: 480,
  },
  featured: {
    widths: [480, 640, 800, 1024, 1280],
    sizes: '(min-width: 1280px) 616px, (min-width: 768px) 50vw, calc(100vw - 32px)',
    fallbackWidth: 800,
  },
  detail: {
    widths: [480, 640, 960, 1280, 1600],
    sizes: '(min-width: 1152px) 728px, (min-width: 1024px) 65vw, calc(100vw - 32px)',
    fallbackWidth: 960,
  },
};

interface EventImageSources {
  source: string;
  preview?: string;
  srcSet?: string;
  sizes?: string;
}

export function getEventImageSources(src: string, size: EventImageSize): EventImageSources {
  // Only resize images from the known image CDN. Preserve unknown/signed
  // backend URLs exactly, since they may not support transformation parameters.
  let url: URL;
  try { url = new URL(src); } catch { return { source: src }; }
  if (url.protocol !== 'https:' || url.hostname !== 'images.unsplash.com') return { source: src };

  const layout = IMAGE_LAYOUTS[size];
  const variant = (width: number, quality: number) => {
    const next = new URL(url);
    next.searchParams.set('w', String(width));
    next.searchParams.set('q', String(quality));
    next.searchParams.set('auto', 'format');
    next.searchParams.delete('dpr');
    return next.toString();
  };
  return {
    source: variant(layout.fallbackWidth, 76),
    preview: variant(64, 30),
    srcSet: layout.widths.map((width) => `${variant(width, 76)} ${width}w`).join(', '),
    sizes: layout.sizes,
  };
}
