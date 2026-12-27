import type { ReportData } from './types';

export type WorkerPhase = 'read' | 'unzip' | 'parse' | 'compute';

export type WorkerRequest = { type: 'parse'; file: File };

export type WorkerResponse =
  | { type: 'progress'; phase: WorkerPhase; pct: number; detail?: string }
  | { type: 'done'; data: ReportData }
  | { type: 'error'; message: string };
