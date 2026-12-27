/// <reference lib="webworker" />
import { unzipSync } from 'fflate';
import { createAnalyzer } from './analyze';
import { REPORT_YEAR, type RawSession, type RawUser } from './types';
import type { WorkerRequest, WorkerResponse } from './worker-types';

const ctx = self as unknown as DedicatedWorkerGlobalScope;

function post(msg: WorkerResponse) {
  ctx.postMessage(msg);
}

function normalizePath(name: string): string {
  return name.replace(/\\/g, '/').replace(/^\.\//, '');
}

function isJson(name: string): boolean {
  return name.toLowerCase().endsWith('.json') && !name.includes('_files/');
}

function parseJson(bytes: Uint8Array): unknown {
  let text = new TextDecoder('utf-8').decode(bytes);
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  return JSON.parse(text);
}

async function handleParse(file: File) {
  post({ type: 'progress', phase: 'read', pct: 4, detail: file.name });
  const buf = await file.arrayBuffer();
  const mb = (buf.byteLength / 1048576).toFixed(1);
  post({ type: 'progress', phase: 'unzip', pct: 14, detail: `${mb} MB` });

  // Yield so the progress message can paint before the synchronous unzip.
  await new Promise((r) => setTimeout(r, 30));

  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(new Uint8Array(buf), {
      filter: (f) => isJson(normalizePath(f.name)),
    });
  } catch (err) {
    throw new Error(
      '无法解压这个文件。请确认选择的是从 DeepSeek 网页端导出的原始 ZIP 包（不要解压后再压缩）。' +
        (err instanceof Error ? `（${err.message}）` : ''),
    );
  }

  const names = Object.keys(entries);
  const sessionNames = names.filter((n) => /(^|\/)chat_sessions\/[^/]+\.json$/i.test(normalizePath(n)));
  const userNames = names.filter((n) => /(^|\/)user\.json$/i.test(normalizePath(n)));
  const otherJson = names.filter(
    (n) => !sessionNames.includes(n) && !userNames.includes(n) && !/chat_session_index\.json$/i.test(n) && !/manifest\.json$/i.test(n),
  );

  const analyzer = createAnalyzer({ year: REPORT_YEAR, source: 'upload' });

  // User identity (only used for a masked greeting label).
  if (userNames.length > 0) {
    try {
      const rawUser = parseJson(entries[userNames[0]]) as RawUser;
      analyzer.setUser(rawUser);
    } catch {
      /* ignore malformed user.json */
    }
  }

  const total = sessionNames.length;
  post({
    type: 'progress',
    phase: 'parse',
    pct: 20,
    detail: total > 0 ? `发现 ${total} 场对话` : '正在查找对话文件',
  });

  let parsed = 0;
  let failed = 0;
  const parseOne = (name: string) => {
    const bytes = entries[name];
    delete entries[name];
    if (!bytes) return;
    try {
      const obj = parseJson(bytes) as RawSession;
      if (obj && Array.isArray(obj.messages)) analyzer.addSession(obj);
      else failed++;
    } catch {
      failed++;
    }
  };

  if (total > 0) {
    let lastPct = -1;
    for (let i = 0; i < sessionNames.length; i++) {
      parseOne(sessionNames[i]);
      parsed++;
      const pct = 20 + Math.floor((72 * (i + 1)) / total);
      if (pct !== lastPct && (i % 20 === 0 || i === total - 1)) {
        lastPct = pct;
        post({ type: 'progress', phase: 'parse', pct, detail: `${i + 1} / ${total} 场对话` });
        if (i % 200 === 0) await new Promise((r) => setTimeout(r, 0));
      }
    }
  } else {
    // Fallback: try every remaining JSON file and keep those with `messages`.
    const candidates = otherJson.filter((n) => !/manifest\.json$/i.test(n) && !/chat_session_index\.json$/i.test(n));
    post({ type: 'progress', phase: 'parse', pct: 30, detail: `扫描 ${candidates.length} 个文件` });
    let scanned = 0;
    for (const name of candidates) {
      const bytes = entries[name];
      delete entries[name];
      try {
        const obj = parseJson(bytes) as RawSession;
        if (obj && Array.isArray(obj.messages)) {
          analyzer.addSession(obj);
          parsed++;
        }
      } catch {
        /* not a session file */
      }
      scanned++;
      if (scanned % 50 === 0) {
        post({
          type: 'progress',
          phase: 'parse',
          pct: 20 + Math.floor((72 * scanned) / Math.max(1, candidates.length)),
          detail: `扫描 ${scanned} / ${candidates.length}`,
        });
        await new Promise((r) => setTimeout(r, 0));
      }
    }
  }

  post({ type: 'progress', phase: 'compute', pct: 94, detail: '正在计算你的年度画像' });
  await new Promise((r) => setTimeout(r, 20));

  const data = analyzer.finish();
  if (data.totals.sessions === 0) {
    if (data.excludedSessions > 0) {
      throw new Error(
        `在压缩包里找到了 ${data.excludedSessions} 场对话，但没有 ${REPORT_YEAR} 年的记录，无法生成 ${REPORT_YEAR} 年度报告。`,
      );
    }
    throw new Error(
      '没有在压缩包里找到 DeepSeek 对话数据。请从 DeepSeek 网页端「设置 → 数据管理」导出历史对话，选择原始 ZIP 包。',
    );
  }

  post({ type: 'progress', phase: 'compute', pct: 100, detail: parsed > 0 ? `${parsed} 场对话已分析` : '完成' });
  post({ type: 'done', data });
}

ctx.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  try {
    if (e.data?.type === 'parse') {
      await handleParse(e.data.file);
    }
  } catch (err) {
    post({
      type: 'error',
      message: err instanceof Error ? err.message : '解析过程中出现了未知错误，请重试。',
    });
  }
};
