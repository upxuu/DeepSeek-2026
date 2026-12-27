import { useState } from 'react';
import { Chapter, ChapterHead } from '../Chapter';
import { KeywordCloud } from '../charts';
import { fmtInt, fmtPercent } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Topics({ data }: { data: ReportData }) {
  const { categories, keywords, phrases } = data;
  const [chosen, choose] = useState(0);
  const current = categories[chosen];
  return <Chapter id="topics" index={4}>
    <div className="split">
      <div>
        <ChapterHead kicker="04　兴趣珊瑚礁" title={<>好奇心长出了<br/><strong>{categories.length}</strong> 种模样</>}/>
        <div className="corals">{categories.map((c,i) => <button key={c.key} aria-pressed={i === chosen} onClick={() => choose(i)}>
          <span>{c.name}</span><i><b style={{background:c.color,width:fmtPercent(c.share,2)}}/></i><span>{fmtPercent(c.share,1)}</span>
        </button>)}</div>
        {current && <p aria-live="polite" className="afterthought">{current.name} · {fmtInt(current.count)} 场对话<br/>{current.examples[0] && `「${current.examples[0]}」`}</p>}
      </div>
      <div className="pearl">{keywords.length ? <KeywordCloud keywords={keywords}/> : '对话还太少，暂未提取到高频词'}
        <small>年度热词 · 来自对话标题与开场白</small>
        {phrases.length > 0 && <p>{phrases.slice(0,4).map(p => `${p.phrase} × ${fmtInt(p.count)}`).join('　')}</p>}
      </div>
    </div>
  </Chapter>;
}
