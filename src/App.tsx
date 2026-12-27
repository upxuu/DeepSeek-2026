import { useCallback, useEffect, useRef, useState } from 'react';
import { Analyzing, ErrorScreen, type ProgressState } from './components/Analyzing';
import { Landing } from './components/Landing';
import { Surface } from './components/Ocean';
import { MotionConfig } from 'motion/react';
import { analyzeRawSessions } from './lib/analyze';
import { DEMO_USER, generateDemoSessions } from './lib/demo';
import { REPORT_YEAR, type ReportData } from './lib/types';
import type { WorkerRequest, WorkerResponse } from './lib/worker-types';
import { useStarMap } from './lib/constellation';
import { Report } from './report/Report';

type Stage = 'landing' | 'analyzing' | 'report' | 'error';

export default function App() {
  const [stage, setStage] = useState<Stage>('landing');
  const [progress, setProgress] = useState<ProgressState>({ phase: 'read', pct: 0 });
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ReportData | null>(null);
  const {days,map} = useStarMap(data);
  const [paused, setPaused] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const workerRef = useRef<Worker | null>(null);

  const killWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => () => killWorker(), [killWorker]);
  useEffect(() => {
    if (stage !== 'analyzing' && fileName) {
      setFileName('');
      setProgress({ phase: 'read', pct: 0 });
    }
  }, [stage, fileName]);

  const handleFile = useCallback(
    (file: File) => {
      const name = file.name || '未命名文件';
      if (!/\.zip$/i.test(name)) {
        setError('请选择 DeepSeek 导出包（.zip 文件）。不需要解压，直接选择原始压缩包即可。');
        setStage('landing');
        return;
      }
      if (file.size === 0) {
        setError('这个文件是空的，请重新导出后再试。');
        setStage('landing');
        return;
      }
      if (file.size > 2 * 1024 * 1024 * 1024) {
        setError('文件超过 2GB，浏览器内解析可能会失败。请确认选择的是 DeepSeek 原始导出包。');
        setStage('landing');
        return;
      }

      setError(null);
      setFileName(name);
      setProgress({ phase: 'read', pct: 0 });
      setStage('analyzing');
      window.scrollTo(0, 0);
      killWorker();

      try {
        const worker = new Worker(new URL('./lib/parse.worker.ts', import.meta.url), { type: 'module' });
        workerRef.current = worker;
        worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
          const msg = e.data;
          if (msg.type === 'progress') {
            setProgress({ phase: msg.phase, pct: msg.pct, detail: msg.detail });
          } else if (msg.type === 'done') {
            setData(msg.data);
            setStage('report');
            window.scrollTo(0, 0);
            killWorker();
          } else if (msg.type === 'error') {
            setError(msg.message);
            setStage('error');
            killWorker();
          }
        };
        worker.onerror = () => {
          setError('解析进程意外中断了。请刷新页面后重试，或换一个浏览器（推荐 Chrome / Edge）。');
          setStage('error');
          killWorker();
        };
        const req: WorkerRequest = { type: 'parse', file };
        worker.postMessage(req);
      } catch (err) {
        setError(err instanceof Error ? err.message : '无法启动本地解析进程。');
        setStage('error');
        killWorker();
      }
    },
    [killWorker],
  );

  const handleDemo = useCallback(() => {
    if (demoBusy) return;
    setDemoBusy(true);
    setError(null);
    // Let the button state paint before the (fast) synchronous analysis.
    setTimeout(() => {
      try {
        const sessions = generateDemoSessions();
        const report = analyzeRawSessions(sessions, DEMO_USER, {
          year: REPORT_YEAR,
          source: 'demo',
        });
        setData(report);
        setStage('report');
        window.scrollTo(0, 0);
      } catch (err) {
        setError(err instanceof Error ? err.message : '示例报告生成失败，请刷新重试。');
        setStage('landing');
      } finally {
        setDemoBusy(false);
      }
    }, 40);
  }, [demoBusy]);

  const cancelAnalyze = useCallback(() => {
    killWorker();
    setStage('landing');
    setProgress({ phase: 'read', pct: 0 });
  }, [killWorker]);

  const restart = useCallback(() => {
    killWorker();
    setData(null);
    setError(null);
    setStage('landing');
    window.scrollTo(0, 0);
  }, [killWorker]);

  return (
    <MotionConfig reducedMotion={paused ? 'always' : 'user'}>
      <Surface lights={map?.texture} stage={stage} paused={paused}/>
      {stage === 'landing' && <Landing paused={paused} onPause={() => setPaused(!paused)} onFile={handleFile} onDemo={handleDemo} error={error} demoBusy={demoBusy} />}
      {stage === 'analyzing' && <Analyzing progress={progress} fileName={fileName} onCancel={cancelAnalyze} />}
      {stage === 'error' && (
        <ErrorScreen
          message={error ?? '解析失败，请重试。'}
          onRetry={restart}
          onDemo={handleDemo}
        />
      )}
      {stage === 'report' && data && <Report data={data} days={days} map={map} onRestart={restart} paused={paused} onPause={() => setPaused(!paused)}/>}
    </MotionConfig>
  );
}
