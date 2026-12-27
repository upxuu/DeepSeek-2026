import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icons';
import { SwimmingWhale } from './SwimmingWhale';
import { hash01 } from '../lib/format';
import { useJourney } from './useJourney';
import './ocean.css';

export function MotionToggle({paused,onPause}: {paused:boolean; onPause:()=>void}) {
  const label = paused ? '播放动画' : '暂停动画';
  return <button className="circle motion-toggle" aria-label={label} title={label} onClick={onPause}>
    {paused ? <Icon name="play" size={17}/> : <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M5 3v10M11 3v10"/></svg>}
  </button>;
}

export function Wordmark() {
  return <span className="wordmark"><b>DeepSeek</b><i/>年度对话报告</span>;
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog className="sheet" ref={ref} aria-label={title} onCancel={onClose}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="sheet-body">
      <button className="circle sheet-close" onClick={onClose} aria-label="关闭"><Icon name="close"/></button>
      {children}
    </div>
  </dialog>;
}


const lights = Array.from({length: 42}, (_, i) => ({
  left: `${100*hash01(`x-${i}`)}%`, top: `${100*hash01(`h-${i}`)}%`,
  width: `${1+hash01(`r${i}`)*(i%6 === 0 ? 6 : 2.2)}px`,
  animationDelay: `${-i*1.3}s`, animationDuration: `${6 + i%7}s`,
}));

export function Bubbles() {
  return <div className="bubbles" aria-hidden="true">{lights.map((style, i) => <i key={i} style={style}/>)}</div>;
}

function Boat() {
  return <svg className="skiff" viewBox="0 0 260 142" fill="#1e1739">
    <path d="M5 95Q129 122 255 96L213 123Q128 132 44 122Z"/>
    <path d="M5 94Q132 119 255 95Q148 126 5 94" fill="#ffdfb2"/>
    <path d="M55 99L74 24Q77 21 80 24L122 105M75 24L75 48" stroke="#362549" strokeWidth="2" fill="none"/>
    <rect x="68" y="46" width="15" height="21" rx="4" fill="#ffcc76" stroke="#372844" strokeWidth="2"/>
    <path d="M148 104L148 50L140 28L129 24L130 15L145 10L154 22L152 30C164 37 158 55 160 65L173 101L161 106L149 67L154 104Z"/>
    <path d="M143 31Q122 51 90 42Q117 54 145 41Q152 71 128 92Q148 98 170 88Q157 68 159 42Z" fill="#ce4857"/>
    <path d="M140 40L127 65M156 43L162 61" stroke="#251839" strokeWidth="5" strokeLinecap="round"/>
    <path d="M37 127Q146 131 235 125Q185 135 157 132L181 137L82 136L116 132Z" opacity=".43"/>
    <circle cx="75" cy="56" r="7" fill="#fff6cf" className="lamp"/>
  </svg>;
}

function Shoal() {
  return <svg viewBox="0 0 440 180" className="shoal" aria-hidden="true">
    {[[15,61,.65],[70,28,.42],[110,75,1],[208,64,.58],[305,15,.44],[255,124,.38],[194,147,.56],[320,90,.82],[78,127,.4],[379,50,.38]].map(([x,y,s]) =>
      <path key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="currentColor" d="M0 0Q25-23 57-3L78-14L73-1L78 11L57 3Q25 21 0 0"/>) }
  </svg>;
}

export function Surface({stage,paused,lights:starLights}: {stage: string; paused: boolean; lights?: HTMLCanvasElement | null}) {
  const ref = useRef<HTMLDivElement>(null);
  useJourney(ref, stage);
  useEffect(() => {
    const root = ref.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reduced.matches) return;
      x = (e.clientX / innerWidth - .5) * 28;
      y = (e.clientY / innerHeight - .5) * 20;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        root.style.setProperty('--x', `${x}px`);
        root.style.setProperty('--y', `${y}px`);
      });
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      root.style.removeProperty('--x');
      root.style.removeProperty('--y');
    };
    if (paused) return;
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      reset();
    };
  }, [paused]);
  return <div className={`surface${paused ? ' paused' : ''}`} ref={ref}>
    <div className="seabed shallow"/><div className="seabed twilight"/><div className="seabed abyss"/>
    <div className="vista ruins"/><div className="vista aurora"/>
    <div className="vista garden"/><div className="vista medusae"/>
    <div className="vista lanterns"/>
    <div className="school"><Shoal/></div>
    <div className="sky" aria-hidden="true">
      <div className="painting"/>
      <div className="azimuth"><i/><i/><i/></div>
      <div className="reflection">{lights.slice(0,20).map((s,i) => <i key={i} style={{...s,width:`${4+i%4*4}%`}}/>)}</div>
      <Boat/><div className="meteor"/>
    </div>
    <div className="wake"/>
    <div className="passenger"><div className="flight"><SwimmingWhale lights={starLights} paused={paused}/></div></div>
    <div className="dust"><Bubbles/></div>
  </div>;
}
