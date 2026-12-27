import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useReveal } from '../lib/useReveal';

interface CountUpProps {
  value: number;
  duration?: number;
  decimals?: number;
  format?: (n: number) => string;
  start?: boolean;
  paused?: boolean;
  className?: string;
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function CountUp({ value, duration = 1500, decimals = 0, format, start, paused, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useReveal(ref, { threshold: 0.3 });
  const reduced = useReducedMotion();
  const shouldStart = start ?? inView;
  const [display, setDisplay] = useState(0);
  const finished = useRef(false);

  useEffect(() => {
    if (!shouldStart) return;
    if (reduced || paused || finished.current) {
      finished.current = true;
      setDisplay(value);
      return;
    }
    let raf = 0;
    let lastPaint = -Infinity;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      // Numbers do not need a full 60fps React render. Keeping the animation
      // clock at 30fps leaves the canvas and background motion more headroom,
      // while the final frame still lands exactly on the formatted value.
      if (p === 1 || now - lastPaint >= 1000 / 30) {
        setDisplay(value * easeOutExpo(p));
        lastPaint = now;
      }
      if (p < 1) raf = requestAnimationFrame(tick);
      else finished.current = true;
    };
    raf = requestAnimationFrame(tick);
    const finish = window.setTimeout(() => {
      cancelAnimationFrame(raf);
      finished.current = true;
      setDisplay(value);
    },duration + 50);
    return () => {
      clearTimeout(finish);
      cancelAnimationFrame(raf);
    };
  }, [shouldStart, value, duration, reduced, paused]);

  const text = format
    ? format(display)
    : display.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
