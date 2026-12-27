import { Chapter, Readings } from '../Chapter';
import { CountUp } from '../../components/CountUp';
import { dateKey, fmtInt, fmtMonthDay } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Overview({ data, paused }: { data: ReportData; paused:boolean }) {
  const {totals:t,range} = data;
  return <Chapter id="overview" index={1}>
    <div className="kicker">01　年度总览</div>
    <h2>这一年，来回 <strong><CountUp paused={paused} value={t.messages} format={fmtInt}/></strong> 条消息</h2>
    <p>你发出了 {fmtInt(t.userMessages)} 条消息，DeepSeek 回复了 {fmtInt(t.assistantMessages)} 条。</p>
    <div className="echoes">
      <div><small>{fmtMonthDay(dateKey(new Date(range.first)))}　/　第一条消息来自</small>「{range.firstTitle}」</div>
      {t.sessions>1 && <div><small>{fmtMonthDay(dateKey(new Date(range.last)))}　/　最近一条消息来自</small>「{range.lastTitle}」</div>}
    </div>
    <Readings items={[
      ['你写下的字',fmtInt(t.userChars)], ['DeepSeek 回复字数',fmtInt(t.assistantChars)],
      ['平均每场消息',`${data.peak.avgMsgsPerSession.toFixed(1)} 条`], ['累计 Token',fmtInt(t.tokens)],
    ]}/>
  </Chapter>;
}
