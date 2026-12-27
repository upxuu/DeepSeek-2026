import { dateKey, fmtInt, fmtMonthDay, fmtWan, hash01 } from './format';
import type { StarMap } from './constellation';
import type { ReportData } from './types';

export const POSTER_W = 1080;
export const POSTER_H = 1920;

const SANS = '"PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
const DISPLAY = '"Bahnschrift", "DIN Alternate", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

type Ctx = CanvasRenderingContext2D;

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function glassCard(ctx: Ctx, x: number, y: number, w: number, h: number, r = 28) {
  roundRect(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.075)');
  g.addColorStop(1, 'rgba(255,255,255,0.022)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(160,180,255,0.18)';
  ctx.stroke();
}

function setLetterSpacing(ctx: Ctx, value: string) {
  (ctx as unknown as { letterSpacing?: string }).letterSpacing = value;
}

function drawBrandMark(ctx: Ctx, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#93a7ff');
  g.addColorStop(0.55, '#4d6bfe');
  g.addColorStop(1, '#2f8fe8');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125,211,252,0.9)';
  ctx.lineWidth = size * 0.045;
  ctx.beginPath();
  ctx.ellipse(size / 2, size / 2, size * 0.42, size * 0.15, (-24 * Math.PI) / 180, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fcd34d';
  ctx.beginPath();
  ctx.arc(size * 0.82, size * 0.28, size * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function truncate(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

/** Render the shareable 1080×1920 annual poster. Pure canvas 2D, no network. */
export function renderPoster(data: ReportData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const W = POSTER_W;
  const H = POSTER_H;
  const t = data.totals;
  const p = data.persona;
  const M = 84;

  /* ---------- background ---------- */
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#05070f');
  bg.addColorStop(0.45, '#0a1128');
  bg.addColorStop(1, '#050813');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(900, 180, 0, 900, 180, 700);
  glow1.addColorStop(0, 'rgba(77,107,254,0.42)');
  glow1.addColorStop(1, 'rgba(77,107,254,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(80, 1500, 0, 80, 1500, 760);
  glow2.addColorStop(0, 'rgba(124,58,237,0.3)');
  glow2.addColorStop(1, 'rgba(124,58,237,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  const glow3 = ctx.createRadialGradient(980, 1760, 0, 980, 1760, 520);
  glow3.addColorStop(0, 'rgba(125,211,252,0.16)');
  glow3.addColorStop(1, 'rgba(125,211,252,0)');
  ctx.fillStyle = glow3;
  ctx.fillRect(0, 0, W, H);

  /* ---------- stars ---------- */
  for (let i = 0; i < 190; i++) {
    const x = hash01(`px${i}`) * W;
    const y = hash01(`py${i}`) * H;
    const r = 0.6 + hash01(`pr${i}`) * 1.9;
    const a = 0.14 + hash01(`pa${i}`) * 0.55;
    const palette = ['#ffffff', '#cfe0ff', '#b9c8ff', '#93a7ff', '#ffe9b8'];
    ctx.globalAlpha = a;
    ctx.fillStyle = palette[Math.floor(hash01(`pc${i}`) * palette.length)];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // shooting star
  {
    const sx = 760;
    const sy = 120;
    const lg = ctx.createLinearGradient(sx, sy, sx - 190, sy + 80);
    lg.addColorStop(0, 'rgba(255,255,255,0.9)');
    lg.addColorStop(0.4, 'rgba(147,167,255,0.45)');
    lg.addColorStop(1, 'rgba(147,167,255,0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 190, sy + 80);
    ctx.stroke();
  }

  // orbit rings top-right
  ctx.save();
  ctx.translate(905, 250);
  ctx.strokeStyle = 'rgba(147,167,255,0.2)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 14]);
  ctx.beginPath();
  ctx.arc(0, 0, 330, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(125,211,252,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 320, 118, (-24 * Math.PI) / 180, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fcd34d';
  ctx.beginPath();
  ctx.arc(-320, 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  /* ---------- header ---------- */
  drawBrandMark(ctx, M, 66, 44);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#93a7ff';
  ctx.font = `600 23px ${DISPLAY}`;
  setLetterSpacing(ctx, '7px');
  ctx.fillText('DEEPSEEK WRAPPED · 2026', M + 62, 98);
  setLetterSpacing(ctx, '0px');

  /* ---------- hero title ---------- */
  const yearGrad = ctx.createLinearGradient(M, 150, M + 460, 330);
  yearGrad.addColorStop(0, '#ffffff');
  yearGrad.addColorStop(0.55, '#b9c8ff');
  yearGrad.addColorStop(1, 'rgba(77,107,254,0.55)');
  ctx.fillStyle = yearGrad;
  ctx.font = `700 172px ${DISPLAY}`;
  ctx.fillText('2026', M - 6, 326);

  ctx.fillStyle = '#f5f7ff';
  ctx.font = `700 54px ${SANS}`;
  ctx.fillText('年度', 536, 238);
  ctx.fillText('求索报告', 536, 306);

  ctx.fillStyle = '#8c98c2';
  ctx.font = `400 25px ${SANS}`;
  ctx.fillText(`致 ${data.user.label}`, 538, 356);

  ctx.fillStyle = '#b6c0e3';
  ctx.font = `400 27px ${SANS}`;
  ctx.fillText('你的 2026，藏在每一次提问里。', M, 408);

  // divider
  const lineGrad = ctx.createLinearGradient(M, 0, W - M, 0);
  lineGrad.addColorStop(0, 'rgba(160,180,255,0.4)');
  lineGrad.addColorStop(1, 'rgba(160,180,255,0.03)');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(M, 442, W - M * 2, 2);

  /* ---------- hero number ---------- */
  ctx.fillStyle = '#b6c0e3';
  ctx.font = `400 27px ${SANS}`;
  ctx.fillText('这一年，你向 DeepSeek 发起了', M, 510);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 116px ${DISPLAY}`;
  const sessStr = fmtInt(t.sessions);
  ctx.fillText(sessStr, M - 4, 632);
  const sessW = ctx.measureText(sessStr).width;
  ctx.fillStyle = '#b6c0e3';
  ctx.font = `500 36px ${SANS}`;
  ctx.fillText('次求索', M + sessW + 18, 628);

  // right-side mini stats
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8c98c2';
  ctx.font = `400 23px ${SANS}`;
  ctx.fillText('消息总数', W - M, 524);
  ctx.fillStyle = '#e8ecff';
  ctx.font = `600 42px ${DISPLAY}`;
  ctx.fillText(`${fmtInt(t.messages)} 条`, W - M, 574);
  ctx.fillStyle = '#8c98c2';
  ctx.font = `400 23px ${SANS}`;
  ctx.fillText('你写下的字', W - M, 614);
  ctx.fillStyle = '#e8ecff';
  ctx.font = `600 42px ${DISPLAY}`;
  const uw = fmtWan(t.userChars);
  ctx.fillText(`${uw.value} ${uw.unit} 字`, W - M, 662);
  ctx.textAlign = 'left';

  /* ---------- stat tiles 3×2 ---------- */
  const tileW = 296;
  const tileH = 138;
  const gap = 24;
  const gridY = 712;
  const tw = fmtWan(t.tokens);
  const tiles: { label: string; value: string; unit: string }[] = [
    { label: '深度思考', value: fmtInt(t.thinkingCount), unit: '次' },
    { label: '联网搜索', value: fmtInt(t.searchSessions), unit: '场' },
    { label: '上传文件', value: fmtInt(t.files), unit: '个' },
    { label: '活跃天数', value: fmtInt(t.activeDays), unit: '天' },
    { label: '最长连续活跃', value: fmtInt(t.longestStreak), unit: '天' },
    { label: '累计 Token', value: tw.value, unit: `${tw.unit} Token` },
  ];
  tiles.forEach((tile, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = M + col * (tileW + gap);
    const y = gridY + row * (tileH + gap);
    glassCard(ctx, x, y, tileW, tileH, 24);
    ctx.fillStyle = '#8c98c2';
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText(tile.label, x + 26, y + 46);
    ctx.fillStyle = '#f5f7ff';
    ctx.font = `700 46px ${DISPLAY}`;
    ctx.fillText(tile.value, x + 26, y + 108);
    const vw = ctx.measureText(tile.value).width;
    ctx.fillStyle = '#8c98c2';
    ctx.font = `400 21px ${SANS}`;
    ctx.fillText(tile.unit, x + 26 + vw + 8, y + 106);
  });

  /* ---------- keywords ---------- */
  const kwY = gridY + 2 * (tileH + gap) + 46;
  ctx.fillStyle = '#f5f7ff';
  ctx.font = `600 30px ${SANS}`;
  ctx.fillText('年度关键词', M, kwY);
  ctx.fillStyle = '#66719a';
  ctx.font = `400 21px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('从标题与开场白中提取', W - M, kwY);
  ctx.textAlign = 'left';

  const words = data.keywords.slice(0, 12);
  let cx = M;
  let cy = kwY + 28;
  const chipH = 54;
  ctx.font = `500 26px ${SANS}`;
  for (const w of words) {
    const text = w.word.length > 12 ? `${w.word.slice(0, 11)}…` : w.word;
    const tw2 = ctx.measureText(text).width;
    const cw = tw2 + 44;
    if (cx + cw > W - M) {
      cx = M;
      cy += chipH + 14;
    }
    roundRect(ctx, cx, cy, cw, chipH, chipH / 2);
    ctx.fillStyle = 'rgba(77,107,254,0.16)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(147,167,255,0.34)';
    ctx.stroke();
    ctx.fillStyle = '#dfe6ff';
    ctx.fillText(text, cx + 22, cy + 36);
    cx += cw + 14;
    if (cy > kwY + 28 + 2 * (chipH + 14)) break;
  }

  /* ---------- persona card ---------- */
  const py = 1272;
  const ph = 258;
  glassCard(ctx, M, py, W - M * 2, ph, 30);
  // accent glow inside card
  const pg = ctx.createRadialGradient(M + 780, py + 130, 0, M + 780, py + 130, 260);
  pg.addColorStop(0, `${p.accent}33`);
  pg.addColorStop(1, `${p.accent}00`);
  roundRect(ctx, M, py, W - M * 2, ph, 30);
  ctx.fillStyle = pg;
  ctx.fill();

  ctx.fillStyle = '#8c98c2';
  ctx.font = `400 22px ${SANS}`;
  setLetterSpacing(ctx, '4px');
  ctx.fillText('你的年度求索人格', M + 36, py + 54);
  setLetterSpacing(ctx, '0px');

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 62px ${SANS}`;
  ctx.fillText(p.name, M + 34, py + 126);

  ctx.fillStyle = p.accent;
  ctx.font = `600 18px ${DISPLAY}`;
  setLetterSpacing(ctx, '5px');
  ctx.fillText(p.en, M + 38, py + 162);
  setLetterSpacing(ctx, '0px');

  ctx.fillStyle = '#b6c0e3';
  ctx.font = `400 24px ${SANS}`;
  ctx.fillText(`「${truncate(p.tagline, 18)}」`, M + 36, py + 208);

  // mini radar
  const rcx = W - M - 134;
  const rcy = py + ph / 2;
  const R = 78;
  const n = p.radar.length;
  const rpt = (i: number, v: number) => {
    const rad = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [rcx + Math.cos(rad) * R * v, rcy + Math.sin(rad) * R * v] as const;
  };
  for (const v of [0.25, 0.5, 0.75, 1]) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const [x, y] = rpt(i, v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(160,180,255,0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const [x, y] = rpt(i, 1);
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(160,180,255,0.16)';
  ctx.stroke();
  ctx.beginPath();
  p.radar.forEach((d, i) => {
    const [x, y] = rpt(i, Math.max(0.08, d.value / 100));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = `${p.accent}55`;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  p.radar.forEach((d, i) => {
    const [x, y] = rpt(i, Math.max(0.08, d.value / 100));
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  /* ---------- highlight quote ---------- */
  const hy = py + ph + 70;
  ctx.fillStyle = '#93a7ff';
  ctx.font = `600 22px ${SANS}`;
  setLetterSpacing(ctx, '4px');
  ctx.fillText('年度之最', M, hy);
  setLetterSpacing(ctx, '0px');

  ctx.fillStyle = '#e8ecff';
  ctx.font = `500 30px ${SANS}`;
  ctx.fillText(
    `最长的一场对话 · ${fmtInt(data.highlights.longest.messages)} 条消息`,
    M,
    hy + 46,
  );
  ctx.fillStyle = '#8c98c2';
  ctx.font = `400 25px ${SANS}`;
  ctx.fillText(`《${truncate(data.highlights.longest.title, 26)}》`, M, hy + 88);

  /* ---------- footer ---------- */
  ctx.fillStyle = 'rgba(160,180,255,0.18)';
  ctx.fillRect(M, H - 168, W - M * 2, 2);

  const firstDay = dateKey(new Date(data.range.first));
  const lastDay = dateKey(new Date(data.range.last));
  ctx.fillStyle = '#8c98c2';
  ctx.font = `400 23px ${SANS}`;
  ctx.fillText(`${fmtMonthDay(firstDay)} — ${fmtMonthDay(lastDay)} · 全部数据在浏览器本地生成`, M, H - 110);
  ctx.fillStyle = '#66719a';
  ctx.font = `400 21px ${SANS}`;
  ctx.fillText('DeepSeek Wrapped 2026 · 非官方年度报告项目 · 数据从未离开你的设备', M, H - 70);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#93a7ff';
  ctx.font = `700 34px ${DISPLAY}`;
  ctx.fillText('2027 · 继续求索', W - M, H - 88);
  ctx.textAlign = 'left';

  return canvas;
}

/** Only the local illustration, activity counts and a predefined persona go into this print. */
export function renderKeepsake(data: ReportData, map?: StarMap): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const w = canvas.width = POSTER_W;
  const h = canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法绘制星鲸海报');
  const serif = `Georgia, "Songti SC", SimSun, serif`;
  const gold = '#ffdfac';
  const silver = '#c8e3fa';
  const line = (text:string, y:number, font:string, color:string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text,w/2,y,w-144);
  };
  const glow = (x:number,y:number,r:number,color:string) => {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  };
  const bg = ctx.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#08122b');
  bg.addColorStop(.42,'#113860');
  bg.addColorStop(.82,'#0b1735');
  bg.addColorStop(1,'#191936');
  ctx.fillStyle=bg;
  ctx.fillRect(0,0,w,h);
  glow(708,430,620,'#5872b65c');
  glow(430,770,590,'#1e99be70');
  glow(800,1910,640,'#ed936333');
  for (let i=0;i<300;i++) {
    ctx.globalAlpha=.14+hash01(`a-${i}`)*.5;
    ctx.fillStyle=i%13===0 ? gold : silver;
    ctx.beginPath();
    ctx.arc(hash01(`x-${i}`)*w,hash01(`y-${i}`)*h,.6+hash01(`r-${i}`)*1.6,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha=1;
  ctx.textAlign='center';
  setLetterSpacing(ctx,'6px');
  line(`DEEPSEEK   /   ${data.year}`,108,`500 27px ${DISPLAY}`,silver);
  line('星 海 回 声',252,`72px ${serif}`,'#fffaf0');
  setLetterSpacing(ctx,'0px');
  line('每个有对话的日子，都是鲸背上的一颗星。',333,`32px ${serif}`,gold);
  ctx.save();
  ctx.translate(w/2,713);
  ctx.rotate(-.17);
  for (const angle of [-.16,.25]) {
    ctx.beginPath();
    ctx.ellipse(0,0,566,257,angle,0,Math.PI*2);
    ctx.strokeStyle='#daeeff40';
    ctx.lineWidth=1.6;
    ctx.stroke();
  }
  ctx.globalAlpha=.86;
  if (map?.artwork) ctx.drawImage(map.artwork,-480,-248,960,496);
  ctx.globalAlpha=1;
  if (map?.texture) ctx.drawImage(map.texture,-480,-248,960,496);
  ctx.restore();
  line(fmtInt(data.totals.activeDays),1210,`italic 196px ${serif}`,gold);
  line('个活跃日',1275,`36px ${serif}`,silver);
  line(`${fmtInt(data.totals.sessions)} 场对话　 ·　 ${fmtInt(data.totals.messages)} 条消息`,1364,`36px ${SANS}`,'#fffaf0');
  // Twelve points, using the same scale as the monthly chapter.
  const tide = data.monthly.map((m,i) => ({ x:100+80*i, y:1570-108*m.messages/Math.max(1,data.peak.monthMessages) }));
  ctx.beginPath();
  tide.forEach(({x,y},i) => {
    if (i===0) ctx.moveTo(x,y);
    else ctx.bezierCurveTo(x-40,tide[i-1].y,x-40,y,x,y);
  });
  ctx.strokeStyle='#b4e6fc99';
  ctx.lineWidth=3;
  ctx.stroke();
  tide.forEach(({x,y},i) => {
    ctx.fillStyle = i+1===data.peak.month ? gold : silver;
    ctx.beginPath();
    ctx.arc(x,y,i+1===data.peak.month ? 10 : 5,0,2*Math.PI);
    ctx.fill();
    ctx.font=`22px ${DISPLAY}`;
    ctx.fillText(String(i+1).padStart(2,'0'),x,1610);
  });
  line(`年度人格　/　${data.persona.name}`,1754,`46px ${serif}`,gold);
  line(`DeepSeek Wrapped  ·  非官方年度报告${data.source==='demo' ? '  ·  虚构示例' : ''}`,1840,`24px ${SANS}`,'#adbed8');
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('无法生成海报图片'));
    }, 'image/png');
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadJson(data: ReportData, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(blob, filename);
}

export function posterFileName(data: ReportData): string {
  return `deepseek-wrapped-${data.year}.png`;
}
