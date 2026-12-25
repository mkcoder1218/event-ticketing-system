import { gsap } from 'gsap';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

export function RouteMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    const main = root.querySelector('main') ?? root;
    const targets = Array.from(main.children).filter((element): element is HTMLElement => element instanceof HTMLElement).slice(0, 8);
    if (!targets.length) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(targets, { opacity: 0, y: 9, filter: 'blur(5px)' }, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.38, stagger: 0.035,
        ease: 'power2.out', clearProps: 'opacity,transform,filter',
      });
    });
    return () => media.revert();
  }, [pathname]);

  return <div ref={scope} className="contents">{children}</div>;
}
