import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

interface RevealOptions {
  /** Minimum visible fraction of the element (relative to the smaller of element height and viewport) to trigger. */
  threshold?: number;
  once?: boolean;
}

/**
 * Robust "is in viewport" hook. Unlike IntersectionObserver, this is driven by
 * scroll/resize checks plus a couple of delayed probes, so content can never
 * get stuck hidden in webviews where IO callbacks are throttled or dropped.
 */
export function useReveal<T extends Element>(
  ref: RefObject<T | null>,
  { threshold = 0.15, once = true }: RevealOptions = {},
): boolean {
  const [shown, setShown] = useState(false);
  const shownRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      // Ref not attached yet: never leave content stuck hidden.
      const t = window.setTimeout(() => setShown(true), 60);
      return () => window.clearTimeout(t);
    }

    let active = true;
    const timers: number[] = [];

    const measure = () => {
      if (!active) return;
      if (once && shownRef.current) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const overlap = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      const denom = Math.max(1, Math.min(r.height, vh));
      const ratio = Math.max(0, overlap) / denom;
      const visible = ratio >= threshold || (r.top < vh * 0.92 && r.bottom > 0 && ratio > 0.04);
      if (visible) {
        shownRef.current = true;
        setShown(true);
      } else if (!once) {
        shownRef.current = false;
        setShown(false);
      }
    };

    // Measure synchronously on scroll: cheap (one rect read) and does not
    // depend on requestAnimationFrame, which webviews may throttle.
    const onScroll = () => measure();

    measure();
    timers.push(window.setTimeout(measure, 120));
    timers.push(window.setTimeout(measure, 450));

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // IntersectionObserver as an extra trigger when available (never the sole source of truth).
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      try {
        io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) if (e.isIntersecting) measure();
          },
          { threshold: [0, Math.min(0.5, threshold)] },
        );
        io.observe(el);
      } catch {
        io = null;
      }
    }

    return () => {
      active = false;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      io?.disconnect();
    };
  }, [ref, threshold, once]);

  return shown;
}
