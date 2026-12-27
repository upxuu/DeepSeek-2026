import { useState } from 'react';
import { Chapter, ChapterHead } from '../Chapter';
import { fmtBytes, fmtInt } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Search({data}: {data: ReportData}) {
  const t = data.totals;
  const [tab,setTab] = useState(0);
  const lists = [data.search.topQueries.map(x => ({label:x.q, count:x.count})), data.search.topDomains.map(x => ({label:x.domain,count:x.count}))];
  const list = lists[tab];
  return <Chapter id="search" index={6}>
    <div className="split">
      <div>
        <ChapterHead kicker="06　联网搜索" title={t.searchRounds || t.searchSessions ? <>在 <strong>{fmtInt(t.searchSessions)}</strong> 场对话里，<br/>向更远处探寻</> : <>这一年，<br/>没有开启联网搜索</>}
          lead={`共计 ${fmtInt(t.searchRounds)} 轮搜索、${fmtInt(t.searchQueries)} 条查询词，打开了 ${fmtInt(t.openedPages)} 个网页。`}/>
        <div className="switches">{['搜索热词','访问网站'].map((s,i) => <button key={s} aria-pressed={i === tab} onClick={() => setTab(i)}>{s}</button>)}</div>
        <ol className="frequencies">{list.slice(0,tab ? 8 : 10).map((item,i) => <li key={item.label}>
          <b>{i+1}</b><span title={item.label}>{item.label}</span><span>× {fmtInt(item.count)}</span>
        </li>)}</ol>
        {!list.length && <p className="afterthought">没有记录到{tab ? '访问的网站' : '搜索词'}。</p>}
      </div>
      <div>
        <div className="sonar"><i/></div>
        {!!t.files && <div className="cargo">随行文件 · {fmtInt(t.files)} 个，含 {fmtInt(t.images)} 张图片，共 {fmtBytes(t.fileBytes)}<br/>{data.fileTypes.slice(0,6).map(f => `.${f.ext} × ${fmtInt(f.count)}`).join('　')}</div>}
      </div>
    </div>
  </Chapter>;
}
