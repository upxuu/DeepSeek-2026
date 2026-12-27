import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useChapterShow } from './Chapter';
import { WEEKDAY_CN, fmtHour, fmtInt, hash01 } from '../lib/format';
import type { Persona } from '../lib/types';

export function YearHeatmap({ year, daily }: { year: number; daily: { date: string; count: number }[] }) {
  const show = useChapterShow();
  const { cells, weeks, monthCols, max } = useMemo(() => {
    const map = new Map(daily.map((d) => [d.date, d.count]));
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
    const offset = (start.getDay() + 6) % 7;
    const totalWeeks = Math.ceil((offset + days) / 7);
    const list: { date: string; count: number; col: number; row: number; day: number }[] = [];
    let maxCount = 1;
    for (let i = 0; i < days; i++) {
      const d = new Date(year, 0, 1 + i);
      const key = `${year}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const count = map.get(key) ?? 0;
      if (count > maxCount) maxCount = count;
      list.push({ date: key, count, col: Math.floor((offset + i) / 7), row: (offset + i) % 7, day: d.getDate() });
    }
    const mcols: { month: number; col: number }[] = [];
    for (let m = 0; m < 12; m++) {
      const d = new Date(year, m, 1);
      const idx = Math.round((d.getTime() - start.getTime()) / 86400000);
      mcols.push({ month: m + 1, col: Math.floor((offset + idx) / 7) });
    }
    return { cells: list, weeks: totalWeeks, monthCols: mcols, max: maxCount };
  }, [year, daily]);

  const level = (c: number) => {
    if (c <= 0) return 0;
    const r = c / max;
    if (r < 0.12) return 1;
    if (r < 0.3) return 2;
    if (r < 0.58) return 3;
    return 4;
  };
  const colors = ['rgba(255,255,255,0.045)', 'rgba(77,107,254,0.28)', 'rgba(77,107,254,0.55)', 'rgba(99,132,255,0.85)', '#a8baff'];

  return (
    <div className="overflow-x-auto pb-1">
      <div className="inline-block min-w-full">
        <div
          className="relative mb-1.5 h-3.5"
          style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks}, var(--cell))`, columnGap: 'var(--gap)' }}
        >
          {monthCols.map((m) => (
            <span
              key={m.month}
              className="text-[10px] whitespace-nowrap text-mist-500"
              style={{ gridColumnStart: m.col + 1, gridRow: 1 }}
            >
              {m.month}月
            </span>
          ))}
        </div>
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${weeks}, var(--cell))`,
            gridTemplateRows: `repeat(7, var(--cell))`,
            columnGap: 'var(--gap)',
            rowGap: 'var(--gap)',
          }}
        >
          {cells.map((c) => {
            const lv = level(c.count);
            return (
              <motion.div
                key={c.date}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={show ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.3, delay: 0.15 + (c.col / weeks) * 0.9 }}
                title={`${c.date} · ${c.count} 条消息`}
                style={{
                  gridColumnStart: c.col + 1,
                  gridRowStart: c.row + 1,
                  background: lv === 0 ? colors[0] : colors[lv],
                  boxShadow: lv === 4 ? '0 0 10px rgba(147,167,255,0.65)' : undefined,
                  borderRadius: 2.5,
                  width: 'var(--cell)',
                  height: 'var(--cell)',
                }}
                className="heat-cell"
              />
            );
          })}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10.5px] text-mist-500">
        <span>少</span>
        {colors.map((c, i) => (
          <span key={i} className="inline-block h-2.5 w-2.5 rounded-[2px]" style={{ background: c }} />
        ))}
        <span>最多 {fmtInt(max)} 条</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 24h clock dial                                                      */
/* ------------------------------------------------------------------ */

export function ClockDial({ hours, peakHour }: { hours: number[]; peakHour: number }) {
  const [selected, select] = useState(peakHour);
  const max = Math.max(1, ...hours);
  const count = hours[selected] ?? 0;
  const range = fmtHour(selected) + ' – ' + fmtHour(selected+1);
  const length = (n:number) => n>0 ? 5+59*n/max : 0;
  return <div className="clock-dial">
    <svg viewBox="0 0 340 340" aria-hidden="true" onClick={e => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX-rect.left)/rect.width-.5;
      const y = (e.clientY-rect.top)/rect.height-.5;
      if (Math.hypot(x,y) > .18) select((Math.round(Math.atan2(x,-y)*12/Math.PI)+24)%24);
    }}>
      <circle cx="170" cy="170" r="142" stroke="#b5e6ff55" strokeDasharray="1 5.2" fill="none"/>
      <circle cx="170" cy="170" r="62" stroke="#b5e6ff3d" fill="#141e4659"/>
      {hours.map((n,h) => {
        const turn=h*15;
        const tip=101-length(n);
        const peak=h===peakHour && n>0;
        const active=h===selected;
        return <g key={h} transform={`rotate(${turn} 170 170)`}>
          <line x1="170" x2="170" y1="32" y2={h%3===0 ? 20 : 26} stroke={active ? '#fff' : '#b9d4ff94'}/>
          {h%3===0 && <text x="170" y="12" transform={`rotate(${-turn} 170 12)`} fill={peak ? '#ffe1a1' : '#d3e6f7'} textAnchor="middle" dominantBaseline="middle" fontSize="12">{String(h).padStart(2,'0')}</text>}
          {n>0 && <line x1="170" x2="170" y1="101" y2={tip} stroke={peak ? '#ffda82' : active ? '#fff' : '#94eaff'} strokeWidth={active || peak ? 8 : 5} strokeOpacity={active||peak ? 1 : .4+.56*n/max} strokeLinecap="round"/>}
          {active && <circle cx="170" cy={tip} r="8" stroke="#fff" strokeWidth="1.5" fill="none"/>}
        </g>;
      })}
    </svg>
    <div className="clock-readout" aria-live="polite">
      <small>{selected===peakHour && count ? '峰值时段' : '所选时段'}</small>
      <strong>{fmtInt(count)} <span>条</span></strong><span>{range}</span>
    </div>
    <input aria-label="选择小时" aria-valuetext={range+'，'+fmtInt(count)+' 条消息'} type="range" min={0} max={23} value={selected} onChange={e => select(e.currentTarget.valueAsNumber)}/>
  </div>;
}

/* ------------------------------------------------------------------ */
/* Weekday bars                                                        */
/* ------------------------------------------------------------------ */

export function WeekdayBars({ weekdays, peakWeekday }: { weekdays: number[]; peakWeekday: number }) {
  const show = useChapterShow();
  const max = Math.max(1, ...weekdays);
  return (
    <div className="flex items-end gap-2">
      {weekdays.map((count, i) => {
        const pct = (count / max) * 100;
        const isPeak = i === peakWeekday;
        return (
          <div key={i} className="flex min-w-0 flex-1 flex-col items-center">
            <div className="relative h-[76px] w-full">
              <motion.div
                className="absolute bottom-0 left-1/2 w-[62%] max-w-[26px] -translate-x-1/2 rounded-t-[5px]"
                initial={{ height: 0 }}
                animate={show ? { height: `${pct}%` } : { height: 0 }}
                transition={{ duration: 0.8, delay: 0.25 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  background: isPeak
                    ? 'linear-gradient(180deg, #fde68a, #fbbf24 55%, rgba(251,191,36,0.25))'
                    : 'linear-gradient(180deg, rgba(125,211,252,0.9), rgba(77,107,254,0.35))',
                }}
                title={`${WEEKDAY_CN[i]} · ${fmtInt(count)} 条消息`}
              />
            </div>
            <span className={`mt-2 text-[11px] ${isPeak ? 'font-semibold text-amber-200' : 'text-mist-400'}`}>
              {WEEKDAY_CN[i].replace('周', '')}
            </span>
            <span className="mt-1 text-[10px] text-mist-400">{fmtInt(count)}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Category donut + legend                                             */
/* ------------------------------------------------------------------ */

const CLOUD_COLORS = ['#c7d3ff', '#93a7ff', '#7dd3fc', '#b7a4ff', '#fcd34d', '#6ee7b7', '#e8ecff'];

export function KeywordCloud({ keywords }: { keywords: { word: string; score: number }[] }) {
  const show = useChapterShow();
  const items = keywords.slice(0, 32);
  const maxScore = Math.max(1, ...items.map((k) => k.score));
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 sm:gap-x-4">
      {items.map((k, i) => {
        const rank = i / Math.max(1, items.length - 1);
        const size = 13 + Math.pow(1 - rank, 1.6) * 17 + (k.score / maxScore) * 4;
        const color = i < 3 ? '#ffffff' : CLOUD_COLORS[Math.floor(hash01(k.word) * CLOUD_COLORS.length)];
        return (
          <motion.span
            key={k.word}
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={show ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.18 + i * 0.018, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block cursor-default leading-none font-medium tracking-tight transition-transform duration-300 hover:scale-110"
            style={{
              fontSize: `${size.toFixed(1)}px`,
              color,
              opacity: i < 3 ? 1 : 0.55 + (1 - rank) * 0.45,
              textShadow: i < 3 ? '0 0 24px rgba(147,167,255,0.55)' : undefined,
            }}
            title={`出现于 ${k.score} 分的会话权重`}
          >
            {k.word}
          </motion.span>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Radar chart                                                         */
/* ------------------------------------------------------------------ */

export function RadarChart({ persona }: { persona: Persona }) {
  const show = useChapterShow();
  const cx = 200;
  const cy = 170;
  const R = 100;
  const n = persona.radar.length;
  const pt = (i: number, v: number) => {
    const rad = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [cx + Math.cos(rad) * R * v, cy + Math.sin(rad) * R * v] as const;
  };
  const ring = (v: number) =>
    persona.radar.map((_, i) => pt(i, v).join(',')).join(' ');
  const poly = persona.radar.map((d, i) => pt(i, Math.max(0.06, d.value / 100)).join(',')).join(' ');

  return (
    <div className="relative mx-auto aspect-[400/340] w-full max-w-[400px]">
      <div
        className="absolute inset-8 rounded-full opacity-40 blur-3xl"
        style={{ background: `radial-gradient(circle, ${persona.accent}55 0%, transparent 70%)` }}
      />
      <svg viewBox="0 0 400 340" className="relative h-full w-full">
        <defs>
          <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={persona.accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((v) => (
          <polygon
            key={v}
            points={ring(v)}
            fill={v === 1 ? 'rgba(255,255,255,0.015)' : 'none'}
            stroke="rgba(160,180,255,0.14)"
            strokeWidth="1"
          />
        ))}
        {persona.radar.map((_, i) => {
          const [x, y] = pt(i, 1);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(160,180,255,0.13)" strokeWidth="1" />;
        })}
        <motion.g
          initial={{ opacity: 0, scale: 0.4 }}
          animate={show ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '200px 170px' }}
        >
          <polygon points={poly} fill="url(#radarFill)" stroke={persona.accent} strokeWidth="2" strokeLinejoin="round" />
          {persona.radar.map((d, i) => {
            const [x, y] = pt(i, Math.max(0.06, d.value / 100));
            return (
              <g key={d.label}>
                <circle cx={x} cy={y} r="5.5" fill={persona.accent} opacity="0.25" />
                <circle cx={x} cy={y} r="3" fill="#fff" />
              </g>
            );
          })}
        </motion.g>
        {persona.radar.map((d, i) => {
          const [x, y] = pt(i, 1.26);
          const cos = Math.cos(((-90 + (360 / n) * i) * Math.PI) / 180);
          const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end';
          return (
            <text
              key={d.label}
              x={x}
              y={y}
              textAnchor={anchor}
              dominantBaseline="middle"
              fontSize="12"
              fill="#b6c0e3"
              fontFamily="inherit"
            >
              {d.label}
              <tspan fill="#f5f7ff" fontWeight="700" dx="4">
                {d.value}
              </tspan>
            </text>
          );
        })}
      </svg>
    </div>
  );
}
