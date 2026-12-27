export const MONTH_EN = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export const WEEKDAY_CN = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const pad = (n: number) => String(n).padStart(2, '0');

export function fmtInt(n: number): string {
  const v = Math.round(Number.isFinite(n) ? n : 0);
  return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 3847249 -> "384.7 万", 7622819 -> "762.3 万", 12000 -> "1.2 万" */
export function fmtWan(n: number): { value: string; unit: string } {
  const v = Number.isFinite(n) ? Math.max(0, n) : 0;
  if (v >= 1e8) return { value: (v / 1e8).toFixed(2).replace(/\.?0+$/, ''), unit: '亿' };
  if (v >= 1e4) return { value: (v / 1e4).toFixed(1).replace(/\.0$/, ''), unit: '万' };
  return { value: fmtInt(v), unit: '' };
}

export function fmtWanText(n: number): string {
  const { value, unit } = fmtWan(n);
  return unit ? `${value} ${unit}` : value;
}

export function fmtBytes(bytes: number): string {
  const v = Math.max(0, Number.isFinite(bytes) ? bytes : 0);
  if (v >= 1024 ** 3) return `${(v / 1024 ** 3).toFixed(2)} GB`;
  if (v >= 1024 ** 2) return `${(v / 1024 ** 2).toFixed(1)} MB`;
  if (v >= 1024) return `${(v / 1024).toFixed(0)} KB`;
  return `${Math.round(v)} B`;
}

/** 8448 -> "2 小时 20 分", 332 -> "5 分 32 秒", 8.3 -> "8.3 秒" */
export function fmtDuration(secs: number): string {
  const v = Math.max(0, Number.isFinite(secs) ? secs : 0);
  if (v >= 3600) {
    const h = Math.floor(v / 3600);
    const m = Math.floor((v % 3600) / 60);
    return `${h} 小时 ${m} 分`;
  }
  if (v >= 60) {
    const m = Math.floor(v / 60);
    const s = Math.round(v % 60);
    return `${m} 分 ${s} 秒`;
  }
  return `${v >= 10 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, '')} 秒`;
}

/** 8448 -> "02:20:48" (for big digital displays) */
export function fmtClockLong(secs: number): string {
  const v = Math.max(0, Math.round(Number.isFinite(secs) ? secs : 0));
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const s = v % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function clockLabel(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "2026-07-11" -> "7 月 11 日" */
export function fmtMonthDay(date: string): string {
  const [, m, d] = date.split('-');
  if (!m || !d) return date;
  return `${Number(m)} 月 ${Number(d)} 日`;
}

/** "2026-07-11" -> "2026 年 7 月 11 日" */
export function fmtFullDate(date: string): string {
  const [y, m, d] = date.split('-');
  if (!y || !m || !d) return date;
  return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`;
}

export function fmtHour(hour: number): string {
  return `${pad(((hour % 24) + 24) % 24)}:00`;
}

export function fmtPercent(share: number, digits = 0): string {
  return `${(share * 100).toFixed(digits)}%`;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function truncate(s: string, n: number): string {
  if (!s) return '';
  return s.length > n ? `${s.slice(0, Math.max(1, n - 1))}…` : s;
}

/** Deterministic pseudo-random in [0,1) from a string seed. */
export function hash01(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}
