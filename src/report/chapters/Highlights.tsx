import { useState } from 'react';
import { Chapter, ChapterHead } from '../Chapter';
import { fmtDuration, fmtFullDate, fmtInt, fmtWanText } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Highlights({data}: {data: ReportData}) {
  const {highlights:h, totals:t} = data;
  const [selected,select] = useState(0);
  const memories = [
    ['最长的对话',`${fmtInt(h.longest.messages)} 条消息`, h.longest.title, h.longest.date],
    ['最多的用量',h.heaviest.tokens ? `${fmtWanText(h.heaviest.tokens)} Token` : '暂无记录', h.heaviest.title,h.heaviest.date],
    ['最久的思考',t.maxThinkSecs ? fmtDuration(t.maxThinkSecs) : '暂无记录', h.longestThink.title,h.longestThink.date],
    ['最晚的消息',h.latestNight.clock || '暂无记录',h.latestNight.title,h.latestNight.date],
    ['最热闹的一天',`${fmtInt(h.topDay.count)} 条消息`,'',h.topDay.date],
    ['最初的消息',h.firstQuestion.clock,h.firstQuestion.title,h.firstQuestion.date],
    ['每条的字数',`平均 ${fmtInt(h.avgCharsPerUserMsg)} 字`,`全年共写下 ${fmtInt(t.userChars)} 字`,''],
  ];
  const [label,value,title,date] = memories[selected];
  return <Chapter id="highlights" index={7}>
    <div className="split">
      <div><ChapterHead kicker="07　年度之最" title={<>时光里，<br/>总有几颗<strong>珍珠</strong></>}/>
        <div className="memory-index">{memories.map(([name],i) => <button aria-pressed={selected===i} onClick={() => select(i)} key={name}>{name}</button>)}</div>
      </div>
      <div className="keepsake" aria-live="polite" key={selected}><small>{label}</small><strong>{value}</strong><p>{title}</p><small>{date && fmtFullDate(date)}</small></div>
    </div>
  </Chapter>;
}
