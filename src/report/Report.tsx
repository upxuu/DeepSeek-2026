import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, MotionToggle, Wordmark } from '../components/Ocean';
import { useWheelMomentum } from '../components/useWheelMomentum';
import type { StarMap } from '../lib/constellation';
import { StarAtlas } from './StarAtlas';
import { Icon } from '../components/Icons';
import { canvasToBlob, downloadBlob, downloadJson, posterFileName, renderKeepsake, renderPoster } from '../lib/poster';
import type { ReportData } from '../lib/types';
import { Cover } from './chapters/Cover';
import { Overview } from './chapters/Overview';
import { Monthly } from './chapters/Monthly';
import { Rhythm } from './chapters/Rhythm';
import { Topics } from './chapters/Topics';
import { Thinking } from './chapters/Thinking';
import { Search } from './chapters/Search';
import { Highlights } from './chapters/Highlights';
import { Questions } from './chapters/Questions';
import { PersonaChapter } from './chapters/PersonaChapter';
import { Finale } from './chapters/Finale';
import './voyage.css';
import './story.css';

export const CHAPTERS = [
  { id: 'cover', label: '启航' }, { id: 'overview', label: '年度总览' },
  { id: 'monthly', label: '每月潮汐' }, { id: 'rhythm', label: '昼夜节律' },
  { id: 'topics', label: '兴趣珊瑚礁' }, { id: 'thinking', label: '深度思考' },
  { id: 'search', label: '联网搜索' }, { id: 'highlights', label: '年度之最' },
  { id: 'questions', label: '记忆漂流瓶' }, { id: 'persona', label: '年度人格' },
  { id: 'finale', label: '浮出海面' },
];
const number = (n: number) => String(n + 1).padStart(2, '0');

function Poster({data,map,onClose}: {data: ReportData; map?:StarMap; onClose: () => void}) {
  const [detail, setDetail] = useState(false);
  return <Dialog title="年度海报" onClose={onClose}>
    <div className="print-switch" role="group" aria-label="海报版本">
      <button aria-pressed={!detail} onClick={() => setDetail(false)}>星鲸纪念版</button>
      <button aria-pressed={detail} onClick={() => setDetail(true)}>详细数据版</button>
    </div>
    <p className="print-note">{detail ? '含称呼、关键词和对话标题，请谨慎分享' : '不含称呼、关键词和对话标题'}</p>
    <PosterPreview key={String(detail)} data={data} detail={detail} map={map}/>
  </Dialog>;
}

function PosterPreview({data,map,detail}: {data:ReportData; map?:StarMap; detail:boolean}) {
  const [poster,setPoster] = useState<{url:string; blob:Blob}>();
  const [error,setError] = useState('');
  const [attempt,retry] = useState(0);
  useEffect(() => {
    if (!detail && !map && data.totals.activeDays) return;
    let cancelled = false;
    let url = '';
    const t = window.setTimeout(async () => {
      try {
        const blob = await canvasToBlob(detail ? renderPoster(data) : renderKeepsake(data,map));
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setPoster({url,blob});
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : '海报生成失败');
      }
    }, 20);
    return () => {
      cancelled=true;
      window.clearTimeout(t);
      if (url) URL.revokeObjectURL(url);
    };
  },[data,map,detail,attempt]);
  if (error) return <><p role="alert">{error}</p><button className="btn primary" onClick={() => { setError(''); retry(attempt+1); }}>再试一次</button></>;
  if (!poster) return <p role="status">正在绘制年度海报…</p>;
  const filename = detail ? posterFileName(data) : 'deepseek-starwhale-'+data.year+'.png';
  return <div className="poster-preview">
    <img src={poster.url} alt={detail ? '详细数据版海报预览' : '星鲸纪念版海报预览'}/>
    <button className="btn primary" onClick={() => downloadBlob(poster.blob,filename)}><Icon name="download"/>下载 PNG 海报</button>
    <p>1080 × 1920 · 分享前请确认预览内容</p>
  </div>;
}

export function Report({ data, days, map, onRestart, paused, onPause }: {
  days: ReportData['daily']; map?:StarMap;
  data: ReportData; onRestart: () => void; paused:boolean; onPause:()=>void;
}) {
  const [active, setActive] = useState(0);
  const [modal, setModal] = useState<'poster' | 'map' | 'atlas' | null>(null);
  const [starDate,setStarDate] = useState(data.peak.day);
  const openAtlas = (date = data.peak.day) => {
    setStarDate(date);
    setModal('atlas');
  };
  useWheelMomentum(paused || modal !== null);
  const progress = useRef<HTMLDivElement>(null);
  const goTo = useCallback((index: number) => {
    if (!CHAPTERS[index]) return;
    setModal(null);
    window.setTimeout(() => {
      const el = document.getElementById(CHAPTERS[index]?.id);
      if (!el) return;
      setActive(index);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY,
        behavior: paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  }, [paused]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section[data-chapter]'));
    let tops: number[] = [];
    let max = 1;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (progress.current) progress.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      const next = tops.findIndex(top => top >= y + innerHeight * .46);
      setActive(Math.max(0, (next === -1 ? tops.length : next) - 1));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const measure = () => {
      tops = sections.map(section => section.getBoundingClientRect().top + window.scrollY);
      max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      schedule();
    };
    window.scrollTo(0, 0);
    measure();
    const observer = new ResizeObserver(measure);
    sections.forEach(section => observer.observe(section));
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modal || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (e.target instanceof Element && e.target.closest('input,textarea,select,[role="slider"],[contenteditable]')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(active + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, goTo, modal]);

  return <div className="voyage">
    <header className="bridge">
      <button onClick={() => goTo(0)} aria-label="回到封面"><Wordmark/></button>
      <div className="actions">
        {data.source === 'demo' && <span className="demo-mark">示例报告</span>}
        <button className="guide" aria-label="章节导航" onClick={() => setModal('map')}><Icon name="compass" size={17}/>{number(active)} / {CHAPTERS.length} <span>{CHAPTERS[active].label}</span></button>
        <MotionToggle paused={paused} onPause={onPause}/>
        <button className="circle" title="返回首页，重新选择文件" aria-label="重新选择文件" onClick={onRestart}><Icon name="refresh" size={18}/></button>
      </div>
      <div ref={progress} className="progress"/>
    </header>
    <nav className="route" aria-label="航线">{CHAPTERS.map((c,i) => <button key={c.id} onClick={() => goTo(i)} aria-label={`跳到${c.label}`} aria-current={active === i ? 'step' : undefined}><span>{c.label}</span></button>)}</nav>
    <main>
      <Cover data={data} paused={paused} onStart={() => goTo(1)} onAtlas={() => openAtlas()}/>
      <Overview data={data} paused={paused}/><Monthly data={data} onAtlas={openAtlas}/><Rhythm data={data}/>
      <Topics data={data}/><Thinking data={data}/><Search data={data}/>
      <Highlights data={data}/><Questions data={data} onAtlas={openAtlas}/><PersonaChapter data={data}/>
      <Finale data={data} onAtlas={() => openAtlas(days.at(-1)?.date)} onPoster={() => setModal('poster')} onExportJson={() => downloadJson(data, `deepseek-wrapped-${data.year}-summary.json`)} onRestart={onRestart}/>
    </main>
    {modal === 'atlas' && <StarAtlas days={days} map={map} initialDate={starDate} onClose={() => setModal(null)}/>}
    {modal === 'map' && <Dialog title="章节导航" onClose={() => setModal(null)}>
      <div className="eyebrow">{data.year} / DEEPSEEK</div><h2>你的年度航线</h2>
      <div className="chart-list">{CHAPTERS.map((c,i) => <button key={c.id} onClick={() => goTo(i)} aria-current={active === i ? 'step' : undefined}><b>{number(i)}</b>{c.label}</button>)}</div>
    </Dialog>}
    {modal === 'poster' && <Poster data={data} map={map} onClose={() => setModal(null)}/>}
  </div>;
}
