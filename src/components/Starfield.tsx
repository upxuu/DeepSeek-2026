import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  a: number;
  phase: number;
  speed: number;
  vx: number;
  vy: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  len: number;
}

const STAR_COLORS = ['#ffffff', '#cfe0ff', '#b9c8ff', '#93a7ff', '#ffe9b8', '#a5e8ff'];

export function Starfield({ opacity = 1, density = 1 }: { opacity?: number; density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let shooting: ShootingStar | null = null;
    let nextShoot = 2600;
    let raf = 0;
    let last = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(300, Math.max(80, (w * h) / 8200)) * density);
      stars = Array.from({ length: count }, () => {
        const big = Math.random() < 0.06;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: big ? 1.1 + Math.random() * 0.9 : 0.35 + Math.random() * 0.8,
          a: big ? 0.5 + Math.random() * 0.4 : 0.18 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.3 + Math.random() * 1.1,
          vx: (Math.random() - 0.5) * 0.02,
          vy: (Math.random() - 0.5) * 0.014,
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        };
      });
    };

    const draw = (t: number) => {
      const dt = Math.min(48, t - (last || t));
      last = t;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.x += s.vx * dt * 0.06;
        s.y += s.vy * dt * 0.06;
        if (s.x < -4) s.x = w + 4;
        if (s.x > w + 4) s.x = -4;
        if (s.y < -4) s.y = h + 4;
        if (s.y > h + 4) s.y = -4;
        const tw = reduced ? 0.85 : 0.62 + 0.38 * Math.sin(s.phase + (t / 1000) * s.speed);
        const alpha = s.a * tw;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.2) {
          ctx.globalAlpha = alpha * 0.25;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // shooting star
      if (!reduced) {
        if (!shooting && t > nextShoot) {
          const fromLeft = Math.random() < 0.5;
          const x = fromLeft ? Math.random() * w * 0.4 : w * 0.6 + Math.random() * w * 0.4;
          const y = Math.random() * h * 0.35;
          const dir = fromLeft ? 1 : -1;
          const speed = 0.45 + Math.random() * 0.35;
          shooting = {
            x,
            y,
            vx: dir * speed * 0.95,
            vy: speed * 0.42,
            life: 0,
            maxLife: 900 + Math.random() * 500,
            len: 110 + Math.random() * 90,
          };
          nextShoot = t + 4200 + Math.random() * 6500;
        }
        if (shooting) {
          shooting.life += dt;
          shooting.x += shooting.vx * dt;
          shooting.y += shooting.vy * dt;
          const p = shooting.life / shooting.maxLife;
          if (p >= 1 || shooting.x < -200 || shooting.x > w + 200 || shooting.y > h + 100) {
            shooting = null;
          } else {
            const fade = Math.sin(Math.PI * Math.min(1, p));
            const mag = Math.hypot(shooting.vx, shooting.vy);
            const nx = shooting.vx / mag;
            const ny = shooting.vy / mag;
            const tx = shooting.x - nx * shooting.len;
            const ty = shooting.y - ny * shooting.len;
            const g = ctx.createLinearGradient(shooting.x, shooting.y, tx, ty);
            g.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`);
            g.addColorStop(0.35, `rgba(147,167,255,${0.5 * fade})`);
            g.addColorStop(1, 'rgba(147,167,255,0)');
            ctx.globalAlpha = 1;
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(shooting.x, shooting.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    resize();
    if (reduced) {
      draw(0);
    } else {
      raf = requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ opacity }}
    />
  );
}
