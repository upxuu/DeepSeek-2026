import { useEffect, useMemo, useState } from 'react';
import whale from '../art/celestial.webp';
import { hash01 } from './format';
import type { ReportData } from './types';

type Point = { x:number; y:number };
type Day = ReportData['daily'][number];
const distance = (a:Point, b:Point) => (a.x-b.x)**2 + (a.y-b.y)**2;
const width = 960, height = 496;

export function nearest(stars: Point[], point: Point) {
  let best = 0;
  for (let i=1;i<stars.length;i++) {
    if (distance(stars[i],point) < distance(stars[best],point)) best = i;
  }
  return best;
}

// Read only the silhouette of the bundled illustration. The same calendar
// always gives the same constellation, independent of screen resolution.
function silhouette(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = width/4;
  canvas.height = height/4;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const mask = ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const points:Point[] = [];
  for (let i=0;i<mask.length/4;i++) {
    if (mask[4*i+3] > 180) points.push({x:4*(i%canvas.width)+2,y:4*Math.floor(i/canvas.width)+2});
  }
  if (!points.length) throw new Error('Empty silhouette');
  return points;
}

function constellation(days: Day[], mask: Point[]) {
  const stars:Point[] = [];
  for (const day of days) {
    let chosen = mask[0], space = -1;
    // Pick a well-spaced point without a grid, even for a nearly full year.
    for (let j=0;j<24;j++) {
      const p = mask[Math.floor(hash01(`${day.date}:${j}`)*mask.length)];
      const gap = stars.length ? distance(p,stars[nearest(stars,p)]) : Infinity;
      if (gap > space) { space=gap; chosen=p; }
    }
    stars.push(chosen);
  }
  // Assign dates to the finished layout from left to right. The slider,
  // the whale texture and the poster all use this same chronological index.
  stars.sort((a,b) => a.x-b.x);
  const lines = stars.map((p,i) => {
    const neighbors = stars.slice(Math.max(0,i-24),i)
      .filter(q => distance(p,q)<68**2)
      .sort((a,b) => distance(a,p)-distance(b,p));
    return neighbors.slice(0,2).map(q => `M${p.x} ${p.y}L${q.x} ${q.y}`).join('');
  }).join('');
  return {stars,lines};
}

export type StarMap = ReturnType<typeof constellation> & {
  artwork: HTMLImageElement | null;
  texture: HTMLCanvasElement | null;
};

// Paint the lights once, in the same coordinate space as the atlas and poster.
function paintLights(days: Day[], {stars,lines}: ReturnType<typeof constellation>) {
  const canvas = document.createElement('canvas');
  canvas.width = width*2;
  canvas.height = height*2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(2,2);
  ctx.strokeStyle = '#c4f6ff78';
  ctx.lineWidth = 1.15;
  if (lines) ctx.stroke(new Path2D(lines));
  const peak = Math.max(1,...days.map(d => d.count));
  stars.forEach(({x,y},i) => {
    const bright = days[i].count === peak;
    const r = 1.75+4.4*Math.sqrt(days[i].count/peak);
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle = bright ? '#ffca70' : '#fffbe8';
    ctx.shadowColor = bright ? '#ff9e21' : '#7bcfff';
    ctx.shadowBlur = r*3;
    ctx.beginPath();
    ctx.arc(0,0,r,0,Math.PI*2);
    ctx.fill();
    if (bright || (i%17===0 && r>3)) {
      const ray = bright ? r*4.8 : r*2.8;
      ctx.beginPath();
      ctx.moveTo(0,-ray);
      for (let j=0;j<4;j++) {
        ctx.quadraticCurveTo(r*.22,-r*.22,ray,0);
        ctx.rotate(Math.PI/2);
      }
      ctx.fill();
    }
    ctx.restore();
  });
  return canvas;
}

async function buildMap(days: Day[], disposed:()=>boolean): Promise<StarMap | undefined> {
  const image = new Image();
  image.src = whale;
  let projection: ReturnType<typeof constellation>;
  try {
    await image.decode();
    if (disposed()) return;
    projection = constellation(days,silhouette(image));
  } catch {
    if (disposed()) return;
    // Pixel reads may be disabled. Fall back to the whale's spine.
    const stars = days.map((_,i) => {
      const t = (i+.5)/days.length;
      return {x:65+750*t,y:156+115*Math.sin(Math.PI*t)-70*Math.cos(2*Math.PI*t)};
    });
    projection = {stars,lines:''};
  }
  return {...projection, artwork:image.naturalWidth ? image : null, texture:paintLights(days,projection)};
}

export function useStarMap(data: ReportData | null) {
  const days = useMemo(() => (data?.daily ?? []).filter(d => d.count>0).sort((a,b) => a.date.localeCompare(b.date)),[data]);
  const [map,setMap] = useState<StarMap>();
  useEffect(() => {
    let disposed = false;
    setMap(undefined);
    if (days.length) buildMap(days,()=>disposed).then(result => { if (!disposed) setMap(result); });
    return () => { disposed=true; };
  },[days]);
  return {days,map};
}
