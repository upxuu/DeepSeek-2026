import { useEffect } from 'react';
import { clamp } from '../lib/format';

// Touch and precision trackpads already provide momentum. Only smooth line
// wheels and common discrete pixel notches; leave ambiguous input native.
export function useWheelMomentum(disabled: boolean) {
  useEffect(() => {
    if (disabled) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let position = 0;
    let target = 0;
    let last = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const tick = (now: number) => {
      frame = 0;
      // Scrollbar drags, focus changes and browser navigation take precedence.
      if (Math.abs(window.scrollY - position) > 1) return;
      const dt = clamp(now - last, 1, 64);
      last = now;
      position += (target - position) * (1 - Math.exp(-dt / 88));
      if (Math.abs(target - position) < .6) position = target;
      window.scrollTo({ top: position, behavior: 'instant' });
      if (position !== target) frame = requestAnimationFrame(tick);
    };
    const wheel = (e: WheelEvent) => {
      const lines = e.deltaMode === WheelEvent.DOM_DELTA_LINE;
      const notch = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL && (e.deltaY % 100 === 0 || e.deltaY % 120 === 0);
      if (reduced.matches || !e.cancelable || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
        e.deltaX || !e.deltaY || (!lines && !notch) ||
        (e.target instanceof Element && e.target.closest('dialog, input, textarea, select, [data-native-scroll]'))) {
        stop();
        return;
      }
      const delta = e.deltaY * (lines ? 34 : 1);
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (!frame || Math.sign(target - y) !== Math.sign(delta) || Math.abs(y - position) > 1) {
        stop();
        target = position = y;
        last = performance.now();
      }
      target = clamp(target + delta, 0, Math.max(0, max));
      if (target === y) return stop();
      e.preventDefault();
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const interruptions = ['pointerdown', 'touchstart', 'keydown', 'resize', 'blur'] as const;
    interruptions.forEach(type => window.addEventListener(type, stop, { passive:true }));
    window.addEventListener('wheel', wheel, { passive:false });
    reduced.addEventListener('change', stop);
    return () => {
      stop();
      interruptions.forEach(type => window.removeEventListener(type, stop));
      window.removeEventListener('wheel', wheel);
      reduced.removeEventListener('change', stop);
    };
  }, [disabled]);
}
