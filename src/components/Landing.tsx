import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';
import { Dialog, MotionToggle, Wordmark } from './Ocean';
import { useWheelMomentum } from './useWheelMomentum';
import './guide.css';

interface LandingProps {
  onFile: (file: File) => void;
  onDemo: () => void;
  error: string | null;
  demoBusy?: boolean;
  paused: boolean;
  onPause: () => void;
}

function Privacy({ onClose }: { onClose: () => void }) {
  return <Dialog title="隐私说明" onClose={onClose}>
    <div className="eyebrow">星海回声 · 非官方工具</div>
    <h2>隐私说明</h2>
    <div className="privacy-copy">
      <h3>对话只在这台设备上处理</h3>
      <p>选择或拖入 ZIP 后，浏览器在本机读取对话和账号资料，生成年度报告。本站不要求登录，不上传压缩包、文件名、聊天内容或报告，也不把它们写入浏览器存储。</p>
      <h3>哪些信息会联网？</h3>
      <p>在线版用 Umami 统计访问量。独立的统计页会向 stats.upxuu.com 发送固定页面地址、屏幕尺寸和浏览器语言等信息。网络请求会让服务器看到 IP 地址。统计页无法读取你的报告；启用浏览器的「请勿跟踪」可跳过统计。</p>
      <p>点击「打开 DeepSeek」会前往官方网站，登录与数据导出由 DeepSeek 处理。</p>
      <h3>如何清除和分享？</h3>
      <p>重新选择文件、刷新或关闭页面后，本站不保留上次的报告。已下载的文件仍在设备上。详细海报和 JSON 可能含有称呼、对话标题、关键词或搜索词，分享前请先检查。</p>
    </div>
    <button className="btn primary" onClick={onClose}>知道了</button>
  </Dialog>;
}

export function Landing({ onFile, onDemo, error, demoBusy, paused, onPause }: LandingProps) {
  const input = useRef<HTMLInputElement>(null);
  const [privacy, setPrivacy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fromGuide, setFromGuide] = useState(false);
  useWheelMomentum(paused || privacy);
  const chooseFile = (guide: boolean) => {
    setFromGuide(guide);
    input.current?.click();
  };
  const jump = (id: string) => {
    const section = document.getElementById(id)!;
    section.focus({ preventScroll: true });
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY,
      behavior: paused || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  useEffect(() => {
    let depth = 0;
    const drag = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      if (privacy) return;
      if (e.type === 'dragenter') depth++;
      if (e.type === 'dragleave') depth = Math.max(0, depth - 1);
      if (e.type === 'drop') {
        depth = 0;
        const file = e.dataTransfer.files[0];
        if (file && !demoBusy) {
          setFromGuide(!!(e.target instanceof Element && e.target.closest('#export-guide')));
          onFile(file);
        }
      }
      setDragging(depth > 0);
    };
    const events = ['dragenter', 'dragleave', 'dragover', 'drop'] as const;
    events.forEach(type => window.addEventListener(type, drag));
    return () => events.forEach(type => window.removeEventListener(type, drag));
  }, [onFile, demoBusy, privacy]);

  const privacyLink = <button className="text-link" onClick={() => setPrivacy(true)}>隐私说明</button>;
  const alert = error && <div className="invalid" role="alert">{error}</div>;
  return <main className={paused ? 'paused' : ''}>
    <section className="landing" id="home" tabIndex={-1} aria-labelledby="home-title">
      <header className="mast">
        <Wordmark/>
        <div className="actions">
          <button className="guide" onClick={() => jump('export-guide')}><Icon name="book" size={17}/>导出指南</button>
          <MotionToggle paused={paused} onPause={onPause}/>
        </div>
      </header>
      <div className="intro">
        <div className="edition"><span/>2026<span/></div>
        <h1 id="home-title">星海回声</h1>
        <p>有过对话的每一天，都会点亮一颗星。</p>
        <div className="actions boarding">
          <button className="btn primary" disabled={demoBusy} onClick={() => chooseFile(false)}><Icon name="sparkles" size={18}/>开启我的年度报告</button>
          <button className="sample" disabled={demoBusy} onClick={onDemo}>{demoBusy ? '正在生成…' : '先看示例'}<Icon name="arrowRight" size={17}/></button>
        </div>
        {!fromGuide && alert}
        <button className="download-help" onClick={() => jump('export-guide')}>还没有 ZIP？<span>查看下载步骤</span><Icon name="arrowDown" size={16}/></button>
        <div className="privacy"><Icon name="lock" size={15}/>仅在本机解析<span> · 支持拖入 ZIP</span> · {privacyLink}</div>
      </div>
      <footer className="coast"><span>DeepSeek Wrapped　/　非官方年度报告</span><span>2026 <i/> 2027</span></footer>
    </section>
    <section id="export-guide" tabIndex={-1} aria-labelledby="guide-title">
      <div className="guide-content">
        <div className="guide-intro">
          <div className="kicker">导出指南</div>
          <h2 id="guide-title">如何下载<br/>DeepSeek 对话？</h2>
          <p>只需要一份原始 ZIP 压缩包。请在 DeepSeek 官网登录，不必把账号或密码交给本站。</p>
          <a className="btn primary" href="https://chat.deepseek.com/" target="_blank" rel="noopener noreferrer">打开 DeepSeek<Icon name="arrowUpRight" size={19}/></a>
        </div>
        <div className="guide-steps">
          <ol>
            <li><h3>打开网页版设置</h3><p>登录平时聊天用的账号，展开侧边栏，点击头像，进入「设置」。</p></li>
            <li><h3>进入「数据管理」</h3><p>选择导出所有历史对话，按提示确认申请，等待 DeepSeek 打包完成。不同版本的按钮名称可能略有不同。</p></li>
            <li><h3>下载 ZIP，回到这里</h3><p>按提示下载压缩包。无需解压，直接选择文件或把它拖进本页。请不要把原始 ZIP 发给他人。</p></li>
          </ol>
          {fromGuide && alert}
          <div className="guide-actions">
            <button className="btn ghost" disabled={demoBusy} onClick={() => chooseFile(true)}><Icon name="folder" size={18}/>选择 ZIP 生成报告</button>
            {privacyLink}
          </div>
        </div>
      </div>
      <button className="back-home" onClick={() => jump('home')}><Icon name="arrowDown" size={16}/>返回首页</button>
    </section>
    <input type="file" ref={input} hidden accept=".zip,application/zip,application/x-zip-compressed" onChange={e => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
      e.target.value = '';
    }}/>
    {dragging && <div className="drop"><Icon name="upload" size={48}/>松开文件，开始本地解析</div>}
    {privacy && <Privacy onClose={() => setPrivacy(false)}/>}
  </main>;
}
