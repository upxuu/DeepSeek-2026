import { Chapter } from '../Chapter';
import { Icon } from '../../components/Icons';
import { fmtInt } from '../../lib/format';
import type { ReportData } from '../../lib/types';

export function Finale({data,onPoster,onExportJson,onRestart,onAtlas}: {
  data: ReportData; onPoster: () => void; onExportJson: () => void; onRestart: () => void; onAtlas: () => void;
}) {
  return <Chapter id="finale" index={10}>
    <div className="kicker">10　浮出海面</div>
    <h2>下一颗星，<br/>留给 <strong>{data.year + 1}</strong></h2>
    <p>{fmtInt(data.totals.sessions)} 场对话，{data.totals.activeDays} 个有回声的日子。</p>
    {data.totals.activeDays>0 && <button className="atlas-link" onClick={onAtlas}>
      <Icon name="sparkles" size={17}/>回到最后一颗星<Icon name="arrowRight" size={16}/>
    </button>}
    <div className="actions">
      <button className="btn primary" onClick={onPoster}><Icon name="image"/>生成年度海报</button>
      <button className="btn ghost" onClick={onExportJson}><Icon name="download"/>导出数据摘要</button>
    </div>
    <button className="start-over" onClick={onRestart}>返回首页，重新选择导出包</button>
    <small>报告在本机生成 · 数据摘要含有对话标题等个人信息，请谨慎分享</small>
  </Chapter>;
}
