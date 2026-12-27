import { useState } from 'react';
import { Chapter, ChapterHead } from '../Chapter';
import { Icon } from '../../components/Icons';
import { fmtInt, fmtMonthDay } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Questions({data,onAtlas}: {data: ReportData; onAtlas: (date:string)=>void}) {
  const picks = data.highlights.monthlyPicks;
  const [month, pick] = useState(picks[0]?.month ?? 1);
  const memory = picks.find(p => p.month === month);
  const canLocate = memory && data.daily.some(d => d.date===memory.date && d.count>0);
  return <Chapter id="questions" index={8}>
    <ChapterHead kicker="08　记忆漂流瓶" title="那时的你，在想什么？" lead="按今年首次出现的月份，选出每月消息最多的一场对话。"/>
    <div className="memory-leaf">
      <button className="circle" disabled={month===1} aria-label="上一个月" onClick={() => pick(month-1)}><Icon name="arrowRight"/></button>
      <article className="letter" aria-live="polite" key={month}>
        <header><small>{data.year}　/　{memory ? fmtMonthDay(memory.date) : `${month} 月`}</small><b>{String(month).padStart(2,'0')}</b></header>
        <p>{memory ? `「${memory.title}」` : '这个月，没有归入本月的对话。'}</p>
        <footer><small>{memory ? `这场对话今年共 ${fmtInt(memory.messages)} 条消息` : '试试其他月份'}</small>
          {canLocate && <button onClick={() => onAtlas(memory.date)}>在星图上看这天 <Icon name="arrowUpRight" size={15}/></button>}
        </footer>
      </article>
      <button className="circle" disabled={month===12} aria-label="下一个月" onClick={() => pick(month+1)}><Icon name="arrowRight"/></button>
    </div>
    <div className="months" role="group" aria-label="按月回看对话">{data.monthly.map(m => <button key={m.month} onClick={() => pick(m.month)} aria-pressed={month===m.month} aria-label={`${m.month} 月`} data-empty={!m.sessions}>{m.month}月</button>)}</div>
  </Chapter>;
}
