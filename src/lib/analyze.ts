import { CATEGORIES, CATEGORY_MAP, classifySession } from './categories';
import { clamp, clockLabel, dateKey } from './format';
import { createKeywordExtractor } from './keywords';
import { buildPersona } from './persona';
import type {
  CategoryKey,
  CategorySlice,
  MonthlyPoint,
  RawFragment,
  RawMessage,
  RawSession,
  RawUser,
  ReportData,
  SessionRef,
} from './types';

export interface AnalyzeOptions {
  year: number;
  source: 'upload' | 'demo';
  generatedAt?: number;
}

export interface Analyzer {
  setUser(user: RawUser | null): void;
  addSession(raw: RawSession): void;
  readonly sessionCount: number;
  finish(): ReportData;
}

const toNum = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const toStr = (v: unknown): string => (typeof v === 'string' ? v : '');

function parseDate(v: unknown): Date | null {
  if (typeof v !== 'string' || !v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function cleanTitle(v: unknown): string {
  const s = toStr(v).replace(/\s+/g, ' ').trim();
  if (!s) return '未命名对话';
  return s.length > 90 ? `${s.slice(0, 88)}…` : s;
}

function maskLabel(user: RawUser | null): string {
  if (!user) return '求索者';
  const email = toStr(user.email).trim();
  if (email.includes('@')) {
    const local = email.split('@')[0];
    if (local.includes('*')) return local;
    if (local.length >= 5) return `${local.slice(0, 2)}***${local.slice(-2)}`;
    if (local.length >= 2) return `${local.slice(0, 1)}***`;
  }
  return '求索者';
}

function domainOf(url: string): string | null {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
    return host || null;
  } catch {
    const m = url.match(/^https?:\/\/([^/?#]+)/i);
    return m ? m[1].replace(/^www\./i, '').toLowerCase() : null;
  }
}

function extOf(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  const idx = base.lastIndexOf('.');
  if (idx <= 0 || idx === base.length - 1) return '其他';
  const ext = base.slice(idx + 1).toLowerCase();
  return ext.length > 8 ? '其他' : ext;
}

function normalizeQuery(q: string): string {
  return q.replace(/\s+/g, ' ').trim().slice(0, 80);
}

const MONTH_MS = 24 * 3600 * 1000;

export function createAnalyzer(opts: AnalyzeOptions): Analyzer {
  const { year, source } = opts;

  let userLabel = '求索者';
  let excludedSessions = 0;
  let sessions = 0;
  let messages = 0;
  let userMessages = 0;
  let assistantMessages = 0;
  let userChars = 0;
  let assistantChars = 0;
  let tokens = 0;
  let thinkingCount = 0;
  let thinkingSessions = 0;
  let thinkingSecs = 0;
  let searchSessions = 0;
  let searchRounds = 0;
  let searchQueries = 0;
  let openedPages = 0;
  let files = 0;
  let images = 0;
  let fileBytes = 0;

  const monthly: MonthlyPoint[] = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    sessions: 0,
    messages: 0,
    thinking: 0,
    searches: 0,
    files: 0,
  }));
  const hours = new Array<number>(24).fill(0);
  const weekdays = new Array<number>(7).fill(0);
  const daily = new Map<string, number>();

  const catCounts = new Map<CategoryKey, number>();
  const catExamples = new Map<CategoryKey, { title: string; messages: number }[]>();
  const kw = createKeywordExtractor();

  const queryCounts = new Map<string, number>();
  const domainCounts = new Map<string, number>();
  const fileTypeCounts = new Map<string, number>();

  let longest: SessionRef = { title: '', date: '', messages: 0, tokens: 0 };
  let heaviest: SessionRef = { title: '', date: '', messages: 0, tokens: 0 };
  let maxThink = { secs: 0, title: '', date: '' };
  const thinkEvents: { title: string; secs: number; date: string }[] = [];
  let latestNight = { minutes: -1, clock: '', title: '', date: '' };
  let firstQ = { time: Infinity, title: '', date: '', clock: '' };
  let lastQ = { time: -Infinity, title: '', date: '' };
  const monthlyBest: ({ title: string; date: string; messages: number; tokens: number } | null)[] =
    new Array(12).fill(null);

  function bump<K>(map: Map<K, number>, key: K, delta = 1) {
    map.set(key, (map.get(key) ?? 0) + delta);
  }

  function handleFragment(f: RawFragment, mi: number, title: string, date: string) {
    const type = f?.type;
    if (!type) return;
    if (type === 'THINK') {
      thinkingCount++;
      monthly[mi].thinking++;
      const secs = Math.max(0, toNum(f.elapsed_secs));
      thinkingSecs += secs;
      if (secs > maxThink.secs) maxThink = { secs, title, date };
      if (secs > 0 && thinkEvents.length < 4000) thinkEvents.push({ title, secs, date });
    } else if (type === 'TOOL_SEARCH') {
      searchRounds++;
      monthly[mi].searches++;
      const queries = Array.isArray(f.queries) ? f.queries : [];
      for (const q of queries) {
        if (typeof q !== 'string') continue;
        const norm = normalizeQuery(q);
        if (!norm) continue;
        searchQueries++;
        if (queryCounts.has(norm) || queryCounts.size < 4000) bump(queryCounts, norm);
      }
    } else if (type === 'TOOL_OPEN') {
      openedPages++;
      const host = domainOf(toStr(f.url));
      if (host && (domainCounts.has(host) || domainCounts.size < 1500)) bump(domainCounts, host);
    } else if (type === 'FILE') {
      const list = Array.isArray(f.files) ? f.files : [];
      for (const file of list) {
        files++;
        monthly[mi].files++;
        fileBytes += Math.max(0, toNum(file?.file_size));
        if (file?.is_image) images++;
        bump(fileTypeCounts, extOf(toStr(file?.file_name)));
      }
    }
  }

  return {
    setUser(user) {
      userLabel = maskLabel(user);
    },

    get sessionCount() {
      return sessions;
    },

    addSession(raw) {
      const rawMsgs: RawMessage[] = Array.isArray(raw?.messages) ? raw.messages : [];
      if (rawMsgs.length === 0) return;

      const inYear: { msg: RawMessage; d: Date }[] = [];
      for (const m of rawMsgs) {
        const d = parseDate(m?.inserted_at);
        if (d && d.getFullYear() === year) inYear.push({ msg: m, d });
      }
      if (inYear.length === 0) {
        excludedSessions++;
        return;
      }

      const title = cleanTitle(raw.title);
      const firstDate = inYear[0].d;
      const firstDateStr = dateKey(firstDate);
      const mi = firstDate.getMonth();

      let sMessages = 0;
      let sThinking = 0;
      let sSearch = 0;
      let maxTok = 0;
      let opening = '';
      let hasOpening = false;

      for (const { msg, d } of inYear) {
        sMessages++;
        messages++;
        const role = msg.role;
        if (role === 'USER') userMessages++;
        else if (role === 'ASSISTANT') assistantMessages++;

        const h = d.getHours();
        hours[h]++;
        weekdays[(d.getDay() + 6) % 7]++;
        const dk = dateKey(d);
        bump(daily, dk);
        const mm = d.getMonth();
        monthly[mm].messages++;

        const tok = Math.max(0, toNum(msg.accumulated_token_usage));
        if (tok > maxTok) maxTok = tok;

        const minuteOfDay = h * 60 + d.getMinutes();
        if (minuteOfDay > latestNight.minutes) {
          latestNight = {
            minutes: minuteOfDay,
            clock: clockLabel(d),
            title,
            date: dk,
          };
        }
        const t = d.getTime();
        if (t < firstQ.time) {
          firstQ = { time: t, title, date: dk, clock: clockLabel(d) };
        }
        if (t > lastQ.time) {
          lastQ = { time: t, title, date: dk };
        }

        const frags = Array.isArray(msg.fragments) ? msg.fragments : [];
        for (const f of frags) {
          const ft = f?.type;
          if (ft === 'REQUEST') {
            const content = toStr(f.content);
            userChars += content.length;
            kw.addPhrases(content);
            if (!hasOpening && content.trim()) {
              opening = content.trim();
              hasOpening = true;
            }
          } else if (ft === 'RESPONSE') {
            assistantChars += toStr(f.content).length;
          } else if (ft === 'THINK') {
            sThinking++;
          } else if (ft === 'TOOL_SEARCH') {
            sSearch++;
          }
          handleFragment(f, mm, title, dk);
        }
      }

      sessions++;
      monthly[mi].sessions++;
      if (sThinking > 0) thinkingSessions++;
      if (sSearch > 0) searchSessions++;
      tokens += maxTok;

      const ref: SessionRef = { title, date: firstDateStr, messages: sMessages, tokens: maxTok };
      if (sMessages > longest.messages) longest = ref;
      if (maxTok > heaviest.tokens || (maxTok === heaviest.tokens && sMessages > heaviest.messages)) {
        heaviest = ref;
      }

      const prevBest = monthlyBest[mi];
      if (
        !prevBest ||
        sMessages > prevBest.messages ||
        (sMessages === prevBest.messages && maxTok > prevBest.tokens)
      ) {
        monthlyBest[mi] = { title, date: firstDateStr, messages: sMessages, tokens: maxTok };
      }

      // Topic + keyword signals from title and the opening message only.
      const category = classifySession(title, opening);
      bump(catCounts, category);
      const list = catExamples.get(category) ?? [];
      list.push({ title, messages: sMessages });
      list.sort((a, b) => b.messages - a.messages);
      if (list.length > 4) list.length = 4;
      catExamples.set(category, list);
      kw.addSession(title, opening);
    },

    finish() {
      // --- Streak over active days -----------------------------------
      const sortedDays = [...daily.keys()].sort();
      const dayNums = sortedDays.map((ds) => {
        const [y, m, d] = ds.split('-').map(Number);
        return Math.floor(Date.UTC(y, m - 1, d) / MONTH_MS);
      });
      let longestStreak = 0;
      let streakStart = '';
      let streakEnd = '';
      let curLen = 0;
      let curStart = '';
      let prevDay = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < sortedDays.length; i++) {
        const dn = dayNums[i];
        if (dn === prevDay + 1) {
          curLen++;
        } else {
          curLen = 1;
          curStart = sortedDays[i];
        }
        if (curLen > longestStreak) {
          longestStreak = curLen;
          streakStart = curStart;
          streakEnd = sortedDays[i];
        }
        prevDay = dn;
      }

      // --- Peaks ------------------------------------------------------
      let peakHour = 0;
      for (let h = 1; h < 24; h++) if (hours[h] > hours[peakHour]) peakHour = h;
      let peakWeekday = 0;
      for (let w = 1; w < 7; w++) if (weekdays[w] > weekdays[peakWeekday]) peakWeekday = w;

      const activeMonths: number[] = [];
      for (let i = 0; i < 12; i++) if (monthly[i].messages > 0) activeMonths.push(i);
      let peakMonth = 0;
      let quietMonth = 0;
      if (activeMonths.length > 0) {
        const firstM = activeMonths[0];
        const lastM = activeMonths[activeMonths.length - 1];
        peakMonth = firstM;
        quietMonth = firstM;
        for (let i = firstM; i <= lastM; i++) {
          if (monthly[i].messages > monthly[peakMonth].messages) peakMonth = i;
          if (monthly[i].messages < monthly[quietMonth].messages) quietMonth = i;
        }
      }

      let topDay = '';
      let topDayCount = 0;
      for (const [ds, c] of daily) {
        if (c > topDayCount || (c === topDayCount && ds > topDay)) {
          topDay = ds;
          topDayCount = c;
        }
      }

      const msgTotal = Math.max(1, messages);
      const sumHours = (from: number, to: number) => {
        let s = 0;
        for (let h = from; h <= to; h++) s += hours[h];
        return s;
      };
      const lateRatio = sumHours(0, 5) / msgTotal;
      const eveningRatio = sumHours(18, 23) / msgTotal;
      const nightRatio = (sumHours(22, 23) + sumHours(0, 5)) / msgTotal;
      const weekendRatio = (weekdays[5] + weekdays[6]) / msgTotal;

      // --- Days in range (for persistence score) ----------------------
      let activeDaysRatio = 0;
      if (sortedDays.length > 0) {
        const firstDay = dayNums[0];
        const lastDay = dayNums[dayNums.length - 1];
        const span = lastDay - firstDay + 1;
        activeDaysRatio = clamp(daily.size / Math.max(1, span), 0, 1);
        if (sessions < 5) activeDaysRatio = Math.min(activeDaysRatio, 0.5);
      }

      // --- Categories -------------------------------------------------
      const catSlices: CategorySlice[] = CATEGORIES.map((def) => {
        const count = catCounts.get(def.key) ?? 0;
        return {
          ...def,
          count,
          share: sessions > 0 ? count / sessions : 0,
          examples: (catExamples.get(def.key) ?? []).map((e) => e.title),
        };
      })
        .filter((c) => c.count > 0)
        .sort((a, b) => b.count - a.count);

      // --- Keywords & phrases -----------------------------------------
      const { keywords, phrases } = kw.finish();

      // --- Search & files ---------------------------------------------
      const topQueries = [...queryCounts.entries()]
        .map(([q, count]) => ({ q, count }))
        .sort((a, b) => b.count - a.count || a.q.localeCompare(b.q))
        .slice(0, 12);
      const topDomains = [...domainCounts.entries()]
        .map(([domain, count]) => ({ domain, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
      const fileTypes = [...fileTypeCounts.entries()]
        .map(([ext, count]) => ({ ext, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // --- Monthly picks ----------------------------------------------
      const monthlyPicks: ReportData['highlights']['monthlyPicks'] = [];
      for (let i = 0; i < 12; i++) {
        const best = monthlyBest[i];
        if (best) {
          monthlyPicks.push({ month: i + 1, title: best.title, date: best.date, messages: best.messages });
        }
      }

      // --- Persona ----------------------------------------------------
      const persona = buildPersona({
        sessions,
        messages,
        assistantMessages,
        userMessages,
        userChars,
        thinkingCount,
        searchSessions,
        thinkingSessions,
        lateRatio,
        nightRatio,
        eveningRatio,
        weekendRatio,
        activeDaysRatio,
        categoryShares: catSlices.map((c) => ({ key: c.key, share: c.share })),
      });

      const avgCharsPerUserMsg = userMessages > 0 ? userChars / userMessages : 0;

      const data: ReportData = {
        version: 1,
        year,
        generatedAt: opts.generatedAt ?? Date.now(),
        source,
        user: { label: userLabel },
        range: {
          first: Number.isFinite(firstQ.time) ? firstQ.time : 0,
          last: Number.isFinite(lastQ.time) ? lastQ.time : 0,
          firstTitle: firstQ.title,
          lastTitle: lastQ.title,
        },
        excludedSessions,
        totals: {
          sessions,
          messages,
          userMessages,
          assistantMessages,
          userChars,
          assistantChars,
          tokens,
          thinkingCount,
          thinkingSessions,
          thinkingSecs,
          maxThinkSecs: maxThink.secs,
          maxThinkTitle: maxThink.title,
          maxThinkDate: maxThink.date,
          searchSessions,
          searchRounds,
          searchQueries,
          openedPages,
          files,
          images,
          fileBytes,
          activeDays: daily.size,
          longestStreak,
          streakStart,
          streakEnd,
        },
        monthly,
        daily: sortedDays.map((ds) => ({ date: ds, count: daily.get(ds) ?? 0 })),
        hours,
        weekdays,
        peak: {
          hour: peakHour,
          hourCount: hours[peakHour],
          weekday: peakWeekday,
          weekdayCount: weekdays[peakWeekday],
          month: peakMonth + 1,
          monthMessages: monthly[peakMonth].messages,
          quietMonth: quietMonth + 1,
          quietMonthMessages: monthly[quietMonth].messages,
          day: topDay,
          dayCount: topDayCount,
          lateRatio,
          eveningRatio,
          avgMsgsPerSession: sessions > 0 ? messages / sessions : 0,
        },
        categories: catSlices,
        keywords,
        phrases,
        search: { topQueries, topDomains },
        fileTypes,
        highlights: {
          longest,
          heaviest,
          longestThink: maxThink,
          topThinks: (() => {
            const best = new Map<string, { title: string; secs: number; date: string }>();
            for (const ev of thinkEvents) {
              const key = ev.title;
              const prev = best.get(key);
              if (!prev || ev.secs > prev.secs) best.set(key, ev);
            }
            return [...best.values()].sort((a, b) => b.secs - a.secs).slice(0, 6);
          })(),
          latestNight: {
            title: latestNight.title,
            clock: latestNight.clock,
            date: latestNight.date,
          },
          firstQuestion: {
            title: firstQ.title,
            date: firstQ.date,
            clock: firstQ.clock,
          },
          topDay: { date: topDay, count: topDayCount },
          topMonth: { month: peakMonth + 1, count: monthly[peakMonth].messages },
          monthlyPicks,
          avgCharsPerUserMsg,
        },
        persona,
      };

      return data;
    },
  };
}

/** Convenience helper for in-memory datasets (demo mode, tests). */
export function analyzeRawSessions(
  rawSessions: RawSession[],
  user: RawUser | null,
  opts: AnalyzeOptions,
): ReportData {
  const analyzer = createAnalyzer(opts);
  analyzer.setUser(user);
  for (const s of rawSessions) analyzer.addSession(s);
  return analyzer.finish();
}

export function categoryName(key: CategoryKey): string {
  return CATEGORY_MAP[key]?.name ?? '综合问答';
}
