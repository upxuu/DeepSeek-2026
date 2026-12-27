import type { WorkerPhase } from '../lib/worker-types';
import { Wordmark } from './Ocean';

export interface ProgressState {
  phase: WorkerPhase;
  pct: number;
  detail?: string;
}

const phases: Record<WorkerPhase, string> = { read: '读取导出包', unzip: '解压对话记录', parse: '梳理每一场对话', compute: '绘制年度航线' };

export function Analyzing({ progress, fileName, onCancel }: { progress: ProgressState; fileName: string; onCancel: () => void }) {
  const pct = Math.round(Math.max(0, Math.min(100, progress.pct)));
  return <main className="dive"><Wordmark/>
    <div className="dive-line"><div style={{width: `${pct}%`}}></div></div>
    <h1 aria-live="polite">{phases[progress.phase]} · {pct}%</h1>
    <p>{progress.detail || '所有分析均在这台设备上完成'}</p><small>{fileName}</small>
    <button className="btn ghost" onClick={onCancel}>取消并返回</button>
  </main>;
}

export function ErrorScreen({ message, onRetry, onDemo }: { message: string; onRetry: () => void; onDemo: () => void }) {
  return <main className="dive"><Wordmark/>
    <h1>没能读懂这份导出包</h1><p role="alert">{message}</p>
    <small>请选择 DeepSeek 网页端导出的原始 ZIP，无需解压。</small>
    <div className="actions"><button className="btn primary" onClick={onRetry}>返回重选</button><button className="btn ghost" onClick={onDemo}>先看示例</button></div>
  </main>;
}
