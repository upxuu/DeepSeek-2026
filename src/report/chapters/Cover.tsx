import { Chapter } from '../Chapter';
import { Icon } from '../../components/Icons';
import { CountUp } from '../../components/CountUp';
import { dateKey, fmtInt, fmtMonthDay } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Cover({ data, onStart, onAtlas, paused }: { data: ReportData; paused:boolean; onStart: () => void; onAtlas: () => void }) {
  const {totals,range,peak} = data;
  const tied = data.daily.some(day => day.date!==peak.day && day.count===peak.dayCount);
  return <Chapter id="cover" index={0}>
    <div className="dedication">{data.year}　/　致 {data.user.label}</div>
    <h1>这一年，你点亮了<br/><strong><CountUp paused={paused} value={totals.activeDays} format={fmtInt} duration={1850}/></strong> 颗星</h1>
    <div className="swim" aria-hidden="true">
      <div className="orbit">{data.monthly.map(({month,messages}) => {
        const angle = (month-1)*Math.PI/6;
        return <i key={month} className={messages && month===peak.month ? 'north-star' : ''} style={{
          left:`${50+50*Math.cos(angle)}%`,top:`${50+50*Math.sin(angle)}%`,
          width:3+Math.sqrt(messages/Math.max(1,peak.monthMessages))*7,
          opacity:messages ? 1 : .2, animationDelay:`${month*-.37}s`,
        }}/>;
      })}</div>
    </div>
    <p className="cover-note">每个有对话的日子，都是鲸背上的一颗星。<br/>{tied ? '其中一颗最亮的星在' : '最亮的那颗在'} <strong>{fmtMonthDay(peak.day)}</strong>，有 {fmtInt(peak.dayCount)} 条消息。</p>
    <div className="actions embark">
      <button className="btn primary" onClick={onStart}>开始下潜 <Icon name="arrowDown"/></button>
      {totals.activeDays>0 && <button className="atlas-link" onClick={onAtlas}><Icon name="sparkles" size={17}/>探索我的星鲸</button>}
    </div>
    <small>{fmtMonthDay(dateKey(new Date(range.first)))} — {fmtMonthDay(dateKey(new Date(range.last)))}　·　{fmtInt(totals.sessions)} 场对话
      {data.excludedSessions > 0 && ` · 未计入其他年份的 ${fmtInt(data.excludedSessions)} 场对话`}</small>
  </Chapter>;
}
