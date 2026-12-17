import React, { useEffect, useRef } from 'react';
import 'sakura-js/dist/sakura.min.css';
import sakuraScriptRaw from 'sakura-js/dist/sakura.min.js?raw';

interface SakuraInstance {
  start: () => void;
  stop: (graceful?: boolean) => void;
}

type SakuraConstructor = new (
  selector: string,
  options?: {
    className?: string;
    fallSpeed?: number;
    maxSize?: number;
    minSize?: number;
    delay?: number;
    lifeTime?: number;
    position?: string;
    hideScrollbars?: boolean;
    colors?: Array<{
      gradientColorStart: string;
      gradientColorEnd: string;
      gradientColorDegree: number;
    }>;
  },
) => SakuraInstance;

let cachedSakuraCtor: SakuraConstructor | null = null;

function getSakuraConstructor(): SakuraConstructor | null {
  if (cachedSakuraCtor) return cachedSakuraCtor;
  try {
    const factory = new Function(`${sakuraScriptRaw}\nreturn typeof Sakura !== 'undefined' ? Sakura : null;`);
    const ctor = factory() as SakuraConstructor | null;
    cachedSakuraCtor = ctor;
    return ctor;
  } catch {
    return null;
  }
}

export const SakuraBlossomLayer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const SakuraCtor = getSakuraConstructor();
    if (!SakuraCtor) return;

    let instance: SakuraInstance | null = null;
    try {
      instance = new SakuraCtor('#sakura-blossom-overlay', {
        fallSpeed: 1.35,
        minSize: 10,
        maxSize: 18,
        delay: 260,
        hideScrollbars: false,
        colors: [
          {
            gradientColorStart: 'rgba(255, 183, 197, 0.92)',
            gradientColorEnd: 'rgba(255, 224, 232, 0.92)',
            gradientColorDegree: 120,
          },
          {
            gradientColorStart: 'rgba(255, 148, 178, 0.88)',
            gradientColorEnd: 'rgba(255, 209, 224, 0.9)',
            gradientColorDegree: 135,
          },
          {
            gradientColorStart: 'rgba(255, 214, 228, 0.92)',
            gradientColorEnd: 'rgba(255, 245, 248, 0.95)',
            gradientColorDegree: 110,
          },
        ],
      });
    } catch {
      // Ignore if already initialized
    }

    return () => {
      try {
        instance?.stop(false);
      } catch {
        // Ignore cleanup errors
      }
      if (el) {
        el.innerHTML = '';
        el.removeAttribute('data-sakura-anim-id');
      }
    };
  }, []);

  return (
    <div
      id="sakura-blossom-overlay"
      ref={containerRef}
      className="fixed inset-0 z-10 pointer-events-none overflow-hidden"
      aria-hidden="true"
    />
  );
};

