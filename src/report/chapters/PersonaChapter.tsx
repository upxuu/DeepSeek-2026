import { Chapter, ChapterHead } from '../Chapter';
import { RadarChart } from '../charts';
import { fmtHour, fmtInt, fmtPercent } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function PersonaChapter({data}: {data: ReportData}) {
  const {persona:p,totals,peak,categories} = data;
  const favorite = categories[0];
  return <Chapter id="persona" index={9}>
    <div className="split">
      <div className="instrument"><RadarChart persona={p}/></div>
      <div>
        <ChapterHead kicker="09　年度人格" title={<strong>{p.name}</strong>} lead={p.tagline}/>
        <p className="persona-en">{p.en}</p>
        <p>{p.description}</p>
        <div className="traits">{p.traits.map(trait => <span key={trait}>{trait}</span>)}</div>
        <details className="log evidence">
          <summary>从 {fmtInt(totals.sessions)} 场对话里，能读出什么？</summary>
          {favorite && <p>你聊得最多的是{favorite.name}，共 {fmtInt(favorite.count)} 场，占 {fmtPercent(favorite.share,1)}。</p>}
          <p>{fmtHour(peak.hour)} 开始的这一小时，全年累计 {fmtInt(peak.hourCount)} 条消息。最长的一场对话有 {fmtInt(data.highlights.longest.messages)} 条消息。</p>
          {totals.thinkingSessions>0 && <p>有 {fmtInt(totals.thinkingSessions)} 场对话开启了深度思考。</p>}
        </details>
        <small>{totals.sessions<5 ? '对话较少，画像仅供参考。' : '基于本机记录生成的趣味画像，不代表测评或用户排名。'}</small>
      </div>
    </div>
  </Chapter>;
}
