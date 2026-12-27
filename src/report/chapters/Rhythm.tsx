import { Chapter, ChapterHead, Readings } from '../Chapter';
import { ClockDial, WeekdayBars } from '../charts';
import { WEEKDAY_CN, fmtHour, fmtInt, fmtMonthDay, fmtPercent } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Rhythm({ data }: { data: ReportData }) {
  const { peak, hours, weekdays, highlights } = data;
  const night = highlights.latestNight;
  return <Chapter id="rhythm" index={3}>
    <div className="split">
      <div className="clock-face"><div className="instrument"><ClockDial hours={hours} peakHour={peak.hour}/></div><small>点选刻度，或拖动滑杆查看每小时的消息</small></div>
      <div>
        <ChapterHead kicker="03　昼夜节律" title={<>你的灵感，<br/>常在 <strong>{fmtHour(peak.hour)}</strong> 靠岸</>}
          lead={`这一小时里共留下 ${fmtInt(peak.hourCount)} 条消息。一周之中，${WEEKDAY_CN[peak.weekday]}的消息最多。`}/>
        <Readings items={[[`晚间 18–24 时 · ${fmtInt(hours.slice(18).reduce((a,b) => a+b,0))} 条`,fmtPercent(peak.eveningRatio)], [`凌晨 0–6 时 · ${fmtInt(hours.slice(0,6).reduce((a,b) => a+b,0))} 条`,fmtPercent(peak.lateRatio,1)]]}/>
        <WeekdayBars weekdays={weekdays} peakWeekday={peak.weekday}/>
        {night.clock && <p className="afterthought">最晚时刻的消息　{fmtMonthDay(night.date)} {night.clock}<br/>「{night.title}」</p>}
      </div>
    </div>
  </Chapter>;
}
