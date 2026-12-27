import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';
import { Dialog, MotionToggle, Wordmark } from './Ocean';

interface LandingProps {
  onFile: (file: File) => void;
  onDemo: () => void;
  error: string | null;
  demoBusy?: boolean;
  paused: boolean;
  onPause: () => void;
}

export function Landing({ onFile, onDemo, error, demoBusy, paused, onPause }: LandingProps) {
  const input = useRef<HTMLInputElement>(null);
  const [guide, setGuide] = useState(false);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    let depth = 0;
    const drag = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      if (e.type === 'dragenter') depth++;
      if (e.type === 'dragleave') depth = Math.max(0, depth - 1);
      if (e.type === 'drop') {
        depth = 0;
        const file = e.dataTransfer.files[0];
        if (file && !demoBusy) { setGuide(false); onFile(file); }
      }
      setDragging(depth > 0);
    };
    const events = ['dragenter', 'dragleave', 'dragover', 'drop'] as const;
    events.forEach(type => window.addEventListener(type, drag));
    return () => events.forEach(type => window.removeEventListener(type, drag));
  }, [onFile, demoBusy]);

  return <main className={`landing ${paused ? 'paused' : ''}`}>
    <header className="mast">
      <Wordmark/>
      <div className="actions">
        <button className="guide" onClick={() => setGuide(true)}><Icon name="book" size={17}/>导出指南</button>
        <MotionToggle paused={paused} onPause={onPause}/>
      </div>
    </header>
    <div className="intro">
      <div className="edition"><span/>2026<span/></div>
      <h1>星海回声</h1>
      <p>有过对话的每一天，都会点亮一颗星。</p>
      <div className="actions boarding">
        <button className="btn primary" disabled={demoBusy} onClick={() => input.current?.click()}><Icon name="sparkles" size={18}/>开启我的年度报告</button>
        <button className="sample" disabled={demoBusy} onClick={onDemo}>{demoBusy ? '正在生成…' : '先看示例'}<Icon name="arrowRight" size={17}/></button>
        <input type="file" ref={input} hidden accept=".zip,application/zip,application/x-zip-compressed" onChange={e => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = '';
        }}/>
      </div>
      {error && <div className="invalid" role="alert">{error}</div>}
      <div className="privacy"><Icon name="lock" size={15}/>选择 ZIP 导出包，仅在本机解析<span> · 支持拖入文件</span></div>
    </div>
    <footer className="coast"><span>DeepSeek Wrapped　/　非官方年度报告</span><span>2026 <i/> 2027</span></footer>
    {dragging && <div className="drop"><Icon name="upload" size={48}/>松开文件，开始本地解析</div>}
    {guide && <Dialog title="导出指南" onClose={() => setGuide(false)}>
      <div className="eyebrow">出发前的准备</div><h2>如何获取导出包？</h2>
      <ol className="guide-list">
        <li><b>登录 DeepSeek 网页端</b>在浏览器打开 chat.deepseek.com，登录你的账号。</li>
        <li><b>申请数据导出</b>从头像进入「设置」，找到「数据导出」，按提示提交申请。</li>
        <li><b>下载原始 ZIP 文件</b>等待打包完成，下载后无需解压，回到这里选择文件即可。</li>
      </ol>
      <p>导出包可能含私人对话和附件，请妥善保管。报告在浏览器内生成，无需将压缩包发给任何人。</p>
      <button className="btn primary" onClick={() => setGuide(false)}>我知道了</button>
    </Dialog>}
  </main>;
}
