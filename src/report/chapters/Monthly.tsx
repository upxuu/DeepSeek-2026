import { useState } from 'react';
import { Chapter, ChapterHead } from '../Chapter';
import { YearHeatmap } from '../charts';
import { Icon } from '../../components/Icons';
import { fmtInt, fmtMonthDay } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Monthly({ data, onAtlas }: { data: ReportData; onAtlas:(date:string)=>void }) {
  const { monthly, peak, totals } = data;
  const [selected, select] = useState(peak.month - 1);
  const point = monthly[selected];
  const days = data.daily.filter(d => Number(d.date.slice(5,7))===point.month && d.count>0);
  const brightest = days.reduce<typeof days[number] | undefined>((best,d) => !best || d.count>=best.count ? d : best, undefined);
  const memory = data.highlights.monthlyPicks.find(m => m.month===point.month);
  const max = Math.max(1,...monthly.map(m => m.messages));
  const heights = monthly.map(m => 6 + m.messages / max * 74);
  const ridge = heights.reduce((line, h, i) => {
    const x = 100 * i;
    return `${line} C${x} ${100-(heights[i-1] ?? h)} ${x} ${100-h} ${x+50} ${100-h}`;
  }, `M0 ${100-heights[0]}`) + `H1200`;
  return <Chapter id="monthly" index={2}>
    <ChapterHead kicker="02　每月潮汐" title={<>一年里，<strong>{peak.month} 月</strong>的潮水最高</>}
      lead={`这个月有 ${fmtInt(peak.monthMessages)} 条消息，占全年 ${Math.round(100*peak.monthMessages/Math.max(1,totals.messages))}%。选一个月，看看那时在聊什么。`}/>
    <div className="tide" role="group" aria-label="按月查看消息">
      <svg viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="shelf" x2="0" y2="1"><stop stopColor="#79ebfa" stopOpacity=".65"/><stop offset="1" stopColor="#137edd" stopOpacity="0"/></linearGradient></defs>
        {[.52,.72,1].map(s => <path key={s} d={ridge + ' V105H0Z'} transform={`translate(0 ${100*(1-s)}) scale(1 ${s})`} fill="url(#shelf)" opacity={s === 1 ? 1 : .35}/>) }
        <path d={ridge} stroke="#9afffa" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none"/>
      </svg>
      {monthly.map((m,i) => <button key={m.month} onClick={() => select(i)} aria-pressed={i === selected} aria-label={`${m.month} 月，${m.messages} 条消息`}>
        <i style={{height:`${heights[i]}%`}}>{i===selected && <b>{fmtInt(m.messages)}</b>}</i><span>{m.month}<em>月</em></span>
      </button>)}
    </div>
    <div className="tide-key" aria-live="polite">
      <div><b>{point.month} 月</b>　{days.length} 个活跃日　·　{fmtInt(point.sessions)} 场对话　·　{fmtInt(point.messages)} 条消息</div>
      {memory ? <p>本月代表对话 · 「{memory.title}」</p> : <p>{days.length ? '本月的消息来自之前的对话。' : '这个月没有消息记录。'}</p>}
      {brightest && <button className="atlas-link" onClick={() => onAtlas(brightest.date)}><Icon name="sparkles" size={16}/>在星图上看 {fmtMonthDay(brightest.date)} · {fmtInt(brightest.count)} 条消息<Icon name="arrowRight" size={15}/></button>}
    </div>
    <details className="log"><summary>全年足迹 · 最长连续 {totals.longestStreak} 天</summary>
      <p>连续活跃：{fmtMonthDay(totals.streakStart)} — {fmtMonthDay(totals.streakEnd)}　·　最活跃：{fmtMonthDay(peak.day)}，{fmtInt(peak.dayCount)} 条消息</p>
      <p>消息按发送日期统计；同一场对话只计一次，归入今年记录中首次出现的月份。</p>
      <YearHeatmap year={data.year} daily={data.daily}/>
    </details>
  </Chapter>;
}
