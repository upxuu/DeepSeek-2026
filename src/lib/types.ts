/** Shared types for the DeepSeek Wrapped 2026 report pipeline. */

export const REPORT_YEAR = 2026;

export type CategoryKey =
  | 'study'
  | 'tech'
  | 'writing'
  | 'life'
  | 'humanities'
  | 'work'
  | 'other';

export interface CategoryDef {
  key: CategoryKey;
  name: string;
  color: string;
}

/* ------------------------------------------------------------------ */
/* Raw DeepSeek export shapes (format v3, tolerant to missing fields)  */
/* ------------------------------------------------------------------ */

export interface RawFileEntry {
  file_name?: string;
  file_size?: number;
  is_image?: boolean;
  width?: number;
  height?: number;
}

export interface RawFragment {
  type?: string;
  content?: unknown;
  status?: string;
  elapsed_secs?: number;
  queries?: unknown;
  results?: unknown;
  url?: string;
  title?: string;
  files?: RawFileEntry[];
}

export interface RawMessage {
  id?: number;
  role?: string;
  status?: string;
  thinking_enabled?: boolean;
  search_enabled?: boolean;
  accumulated_token_usage?: number;
  inserted_at?: string;
  fragments?: RawFragment[];
}

export interface RawSession {
  id?: string;
  title?: string | null;
  inserted_at?: string;
  updated_at?: string;
  messages?: RawMessage[];
}

export interface RawUser {
  user_id?: string;
  email?: string;
  mobile?: { mobile_number?: string; area_code?: string } | null;
}

/* ------------------------------------------------------------------ */
/* Report data                                                         */
/* ------------------------------------------------------------------ */

export interface SessionRef {
  title: string;
  date: string; // YYYY-MM-DD (local)
  messages: number;
  tokens: number;
}

export interface MonthlyPoint {
  month: number; // 1-12
  sessions: number;
  messages: number;
  thinking: number;
  searches: number;
  files: number;
}

export interface CategorySlice extends CategoryDef {
  count: number;
  share: number; // 0-1
  examples: string[];
}

export interface Persona {
  key: string;
  name: string;
  en: string;
  tagline: string;
  description: string;
  rarity: number; // percentile 0-100
  accent: string;
  radar: { label: string; value: number }[];
  traits: string[];
}

export interface ReportData {
  version: 1;
  year: number;
  generatedAt: number;
  source: 'upload' | 'demo';
  user: { label: string };
  range: {
    first: number;
    last: number;
    firstTitle: string;
    lastTitle: string;
  };
  excludedSessions: number;
  totals: {
    sessions: number;
    messages: number;
    userMessages: number;
    assistantMessages: number;
    userChars: number;
    assistantChars: number;
    tokens: number;
    thinkingCount: number;
    thinkingSessions: number;
    thinkingSecs: number;
    maxThinkSecs: number;
    maxThinkTitle: string;
    maxThinkDate: string;
    searchSessions: number;
    searchRounds: number;
    searchQueries: number;
    openedPages: number;
    files: number;
    images: number;
    fileBytes: number;
    activeDays: number;
    longestStreak: number;
    streakStart: string;
    streakEnd: string;
  };
  monthly: MonthlyPoint[];
  daily: { date: string; count: number }[];
  hours: number[];
  weekdays: number[]; // Mon=0 .. Sun=6
  peak: {
    hour: number;
    hourCount: number;
    weekday: number;
    weekdayCount: number;
    month: number;
    monthMessages: number;
    quietMonth: number;
    quietMonthMessages: number;
    day: string;
    dayCount: number;
    lateRatio: number; // 0:00-5:59 share
    eveningRatio: number; // 18:00-23:59 share
    avgMsgsPerSession: number;
  };
  categories: CategorySlice[];
  keywords: { word: string; score: number }[];
  phrases: { phrase: string; count: number }[];
  search: {
    topQueries: { q: string; count: number }[];
    topDomains: { domain: string; count: number }[];
  };
  fileTypes: { ext: string; count: number }[];
  highlights: {
    longest: SessionRef;
    heaviest: SessionRef;
    longestThink: { title: string; secs: number; date: string };
    topThinks: { title: string; secs: number; date: string }[];
    latestNight: { title: string; clock: string; date: string };
    firstQuestion: { title: string; date: string; clock: string };
    topDay: { date: string; count: number };
    topMonth: { month: number; count: number };
    monthlyPicks: { month: number; title: string; date: string; messages: number }[];
    avgCharsPerUserMsg: number;
  };
  persona: Persona;
}
