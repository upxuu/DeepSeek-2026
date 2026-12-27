import { Chapter, ChapterHead, Readings } from '../Chapter';
import { fmtClockLong, fmtDuration, fmtInt, fmtMonthDay, fmtPercent } from '../../lib/format';
import type { ReportData } from '../../lib/types';

function Jellyfish({secs}: {secs:number}) {
  return <div className="jelly">
    <svg viewBox="0 0 400 480" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="silk" x2=".1" y2="1"><stop stopColor="#ffadc4"/><stop offset=".52" stopColor="#aa96ff"/><stop offset="1" stopColor="#6dcfff" stopOpacity="0"/></linearGradient>
        <radialGradient id="bell" cx=".5" cy=".96" r=".94"><stop stopColor="#ff5da8" stopOpacity=".28"/><stop offset=".7" stopColor="#d369ed" stopOpacity=".6"/><stop offset=".91" stopColor="#ffabd7"/><stop offset="1" stopColor="#ffe9e0"/></radialGradient>
      </defs>
      {Array.from({length:15},(_,i) => <path key={i} d={`M${74+i*18} 204 q${Math.sin(i)*38} 44 -6 80t10 90t${i*3} ${57+(i%4)*20}`} stroke="url(#silk)" strokeWidth={i%3 === 1 ? 10 : 2} opacity={.42+i%4*.13}/>)}
      <ellipse cx="200" cy="207" rx="160" ry="37" fill="#fc93ff" opacity=".45"/>
      <path d="M40 207C21 -36 379 -36 360 207Q351 233 311 212Q278 234 241 216Q201 237 162 216Q122 237 90 213Q53 233 40 207Z" fill="url(#bell)" stroke="#ffb8f3" strokeWidth="3"/>
      <path d="M64 130Q90 55 163 45M185 43h7" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7"/>
    </svg>
    <div><b>{fmtClockLong(secs)}</b>累计思考时长</div>
  </div>;
}

export function Thinking({ data }: { data: ReportData }) {
  const t = data.totals;
  const top = data.highlights.topThinks;
  return <Chapter id="thinking" index={5}>
    <div className="split">
      <Jellyfish secs={t.thinkingSecs}/>
      <div>
        <ChapterHead kicker="05　深度思考" title={t.thinkingCount ? <>有 <strong>{fmtInt(t.thinkingCount)}</strong> 次，<br/>答案来得慢了一点</> : <>这片深海，<br/>还在等你探索</>}
          lead={t.thinkingCount ? `DeepSeek 共思考了 ${fmtDuration(t.thinkingSecs)}。最久的那一次，用了 ${fmtDuration(t.maxThinkSecs)}。` : '今年没有记录到深度思考。遇到需要多步推理的问题时，可以试试开启「深度思考」。'}/>
        {t.thinkingCount > 0 && <Readings items={[
          ['开启思考的对话',`${fmtInt(t.thinkingSessions)} 场`],['占全部对话',fmtPercent(t.thinkingSessions/Math.max(1,t.sessions),1)],
          ['平均每次思考',fmtDuration(t.thinkingSecs/t.thinkingCount)],['平均每场思考次数',t.thinkingSessions ? (t.thinkingCount/t.thinkingSessions).toFixed(1)+' 次' : '暂无记录'],
        ]}/>}
        {top.length > 0 && <details className="log"><summary>想得最久的几次</summary>{top.slice(0,5).map((x,i) => <p key={i}>{fmtMonthDay(x.date)} · {fmtDuration(x.secs)}　「{x.title}」</p>)}</details>}
      </div>
    </div>
  </Chapter>;
}
