import { useState, type MouseEvent } from 'react';
import { Dialog } from '../components/Ocean';
import { Icon } from '../components/Icons';
import whale from '../art/celestial.webp';
import { nearest, type StarMap } from '../lib/constellation';
import { fmtFullDate, fmtInt } from '../lib/format';
import type { ReportData } from '../lib/types';
import './atlas.css';

export function StarAtlas({days,map,initialDate,onClose}: {
  days: ReportData['daily']; map?: StarMap; initialDate:string; onClose:()=>void;
}) {
  const [index,select] = useState(() => Math.max(0,days.findIndex(d => d.date===initialDate)));
  const day = days[index];
  const focus = map?.stars[index];
  const max = Math.max(1,...days.map(d => d.count));
  const pick = (e:MouseEvent<SVGSVGElement>) => {
    if (!map?.stars.length) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    select(nearest(map.stars,{
      x:(e.clientX-bounds.left)*960/bounds.width,
      y:(e.clientY-bounds.top)*496/bounds.height,
    }));
  };
  const stops = [...new Set([0,days.map(d => d.count).lastIndexOf(max),days.length-1])];
  return <Dialog title="我的星鲸" onClose={onClose}>
    <div className="atlas">
      <div className="sky-caption">我的年度星图　/　{days.length} 颗星</div>
      <h2>每一天，都有坐标</h2>
      <div className="sky-map">
        <img src={whale} alt=""/>
        <svg viewBox="0 0 960 496" onClick={pick} aria-hidden="true">
          <path d={map?.lines} stroke="#b8efff" strokeOpacity=".45" strokeWidth="1.1" fill="none"/>
          {map?.stars.map(({x,y},i) => <circle key={days[i].date} cx={x} cy={y} r={1.75+4.4*Math.sqrt(days[i].count/max)} fill={days[i].count===max ? '#ffbf54' : '#fffdf3'}/>)}
          {focus && <g transform={`translate(${focus.x} ${focus.y})`}>
            <circle className="star-ring" r="25" stroke="#ffe5a8" strokeWidth="2" fill="#edb74f40"/>
            <path d="M0 -32 Q2 -2 24 0 Q2 2 0 32 Q-2 2 -24 0 Q-2 -2 0 -32" fill="white"/>
          </g>}
        </svg>
      </div>
      {day && <>
        <div className="date-picker">
          <button className="circle" aria-label="上一个活跃日" disabled={!index} onClick={() => select(index-1)}><Icon name="arrowRight"/></button>
          <div aria-live="polite"><time dateTime={day.date}>{fmtFullDate(day.date)}</time>
            <strong>{fmtInt(day.count)} 条消息</strong>{day.count===max && <span>年度峰值</span>}
          </div>
          <button className="circle" aria-label="下一个活跃日" disabled={index===days.length-1} onClick={() => select(index+1)}><Icon name="arrowRight"/></button>
        </div>
        {days.length>1 && <>
          <input aria-label="按日期查看星光" aria-valuetext={fmtFullDate(day.date)} type="range" min={0} max={days.length-1} value={index}
            onChange={e => select(e.currentTarget.valueAsNumber)}/>
          <div className="sky-stops">{stops.map(i => <button key={i} onClick={() => select(i)} aria-pressed={index===i}>
            {i===0 ? '第一天' : i===days.length-1 ? '最近一天' : '消息最多'}
          </button>)}</div>
          <p>星越大，当天的消息越多。点选星光，或用时间轴和方向键回到那一天。</p>
        </>}
      </>}
    </div>
  </Dialog>;
}
