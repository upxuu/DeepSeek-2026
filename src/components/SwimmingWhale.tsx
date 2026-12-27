import { useEffect, useRef, useState, type MouseEvent } from 'react';
import spine from '../art/spine.webp';
import flippers from '../art/flippers.webp';
import still from '../art/celestial.webp';

// The texture is authored on a 1200 × 620 plane. Allow the tail to sweep
// above and below the plane without moving the whale's anchor in the scene.
const width = 1200;
const margin = 126;
const period = Math.PI * 2 / 5.4;

function bend(x: number, phase: number) {
  const back = Math.max(0, (x - 205) / 940);
  const tail = Math.max(0, (x - 802) / 340);
  return 6 * Math.sin(phase - x / 170)
    + 84 * back ** 1.85 * Math.sin(phase - 4.8 * back)
    + 32 * tail ** 2 * Math.sin(phase - 5.5 * back - .6);
}

function swim(ctx: CanvasRenderingContext2D, body: HTMLImageElement, fins: HTMLImageElement, time: number, luminous?: HTMLCanvasElement, reveal = 0) {
  const phase = time * period;
  const scale = ctx.canvas.width / width;
  const { sin, cos } = Math;
  ctx.resetTransform();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.scale(scale,scale);
  ctx.translate(0,margin);

  // The far fin leads the near one; their shoulders move with the spine.
  function fin(near: boolean) {
    const x = near ? 369 : 295;
    const y = near ? 319 : 353;
    const beat = phase - (near ? 1.6 : .35);
    const [left, right] = near ? [329,807] : [122,329];
    ctx.save();
    ctx.translate(x,y+bend(x,phase));
    ctx.rotate((near ? .29 : -.24)*sin(beat));
    ctx.scale(1, .9+.14*cos(beat));
    ctx.drawImage(fins, left*1.6,0,(right-left)*1.6,fins.height,left-x,-y,right-left,620);
    ctx.restore();
  }

  // Fading filaments trail the caudal peduncle rather than moving as a decal.
  for (let i=0;i<13;i++) {
    ctx.beginPath();
    const light = ctx.createLinearGradient(640,0,1190,0);
    light.addColorStop(0,'#b1efff00');
    light.addColorStop(.48, i%3 ? '#97ebff80' : '#ffe8cca3');
    light.addColorStop(1,'#e3ceff00');
    ctx.strokeStyle = light;
    ctx.lineWidth = i%3 ? 1 : 1.8;
    ctx.moveTo(578,365+bend(578,phase));
    ctx.bezierCurveTo(775,470+2*i+bend(775,phase),955,537+47*sin(phase-i*.35),1195,260+i*13+92*sin(phase-i*.16));
    ctx.stroke();
  }
  // Flecks of light peel away from the tail, following the same bend as the fins.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i=0;i<62;i++) {
    const age = (i*.618 + time/(3.8+i%4))%1;
    const x = 790 + 405*age;
    const y = 382 - 122*age + bend(x,phase) + Math.sin(phase+i*31)*(23+118*age);
    const size = (i%9 === 0 ? 3.1 : 1.45)*Math.sin(Math.PI*age);
    ctx.globalAlpha = .86*Math.sin(Math.PI*age);
    ctx.fillStyle = i%3 ? '#a9ecff' : '#ffdc9b';
    ctx.beginPath();
    ctx.arc(x,y,size,0,2*Math.PI);
    ctx.fill();
    if (i%9 === 0) {
      ctx.fillRect(x-.65,y-3*size,1.3,6*size);
      ctx.fillRect(x-2*size,y-.65,4*size,1.3);
    }
  }
  ctx.restore();
  fin(false);
  // One affine transform per strip. Joining on device-pixel boundaries avoids
  // translucent seams even on fractional zoom levels and small displays.
  const step = Math.max(3,Math.round(ctx.canvas.width / 170));
  for (let px=0;px<ctx.canvas.width;px+=step) {
    const end = Math.min(ctx.canvas.width,px+step);
    const x = px/scale;
    const top = bend(x,phase);
    const slope = (bend(end/scale,phase)-top)/(end-px);
    ctx.setTransform(1, slope*scale, 0, scale, px, (margin+top)*scale);
    ctx.drawImage(luminous && px < reveal*ctx.canvas.width ? luminous : body,x*1.6,0,(end-px)*1.6/scale,body.height,0,0,end-px,620);
  }
  ctx.setTransform(scale,0,0,scale,0,margin*scale);
  fin(true);
}

export function SwimmingWhale({paused,lights}: {paused: boolean; lights?: HTMLCanvasElement | null}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  const pulse = useRef(-Infinity);
  const [echo,setEcho] = useState<{id:number; left:string; top:string}>();
  function greet(e: MouseEvent<HTMLButtonElement>) {
    const button = e.currentTarget;
    // Offsets are in the whale's local plane, even while it rotates and dives.
    const x = e.detail ? e.nativeEvent.offsetX / button.offsetWidth : .33;
    const y = e.detail ? e.nativeEvent.offsetY / button.offsetHeight : .4;
    const now = performance.now();
    pulse.current = paused || matchMedia('(prefers-reduced-motion: reduce)').matches ? -Infinity : now;
    setEcho({id:now,left:`${x*100}%`,top:`${y*100}%`});
  }
  useEffect(() => {
    if (!echo) return;
    const timer = window.setTimeout(() => setEcho(undefined),1250);
    return () => window.clearTimeout(timer);
  },[echo]);
  const opened = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const body = new Image();
    const fins = new Image();
    let luminous: HTMLCanvasElement | undefined;
    let firstLight = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let id = 0;
    let last = 0;
    let ready = false;
    let disposed = false;
    // Embedded views may stop animation frames while remaining visible.
    // A capped, visibility-aware clock keeps the rig moving in those views.
    const paint = () => {
      const now = performance.now();
      const still = reduced.matches || paused;
      const reveal = still ? 1 : Math.min(1,(now-firstLight)/1850);
      // A short extra beat, with a wave that travels down the spine to the tail.
      const age = (now-pulse.current)/1150;
      const kick = !still && age<1 ? Math.sin(Math.PI*age)**2 : 0;
      swim(ctx,body,fins,clock.current + kick*1.35,luminous,reveal);
    };
    const tick = () => {
      const now = performance.now();
      if (last) clock.current += Math.min(1,(now-last)/1000);
      last = now;
      paint();
      id = window.setTimeout(tick, Math.max(8,33-(performance.now()-now)));
    };
    const update = () => {
      clearTimeout(id);
      if (!ready || disposed || document.hidden) return;
      const ratio = Math.min(1.25,canvas.clientWidth * devicePixelRatio/width);
      canvas.width = Math.max(480,Math.round(width*ratio));
      canvas.height = Math.round(canvas.width*(620+2*margin)/width);
      paint();
      canvas.style.opacity='1';
      last=0;
      if (!reduced.matches && !paused) id=window.setTimeout(tick,33);
    };
    body.src=spine;
    fins.src=flippers;
    const resize = new ResizeObserver(update);
    resize.observe(canvas);
    Promise.all([body.decode(),fins.decode()]).then(() => {
      if (disposed) return;
      if (lights) {
        // Bake the constellation into the spine so its stars bend with the whale.
        const skin = document.createElement('canvas');
        skin.width = body.naturalWidth;
        skin.height = body.naturalHeight;
        const g = skin.getContext('2d');
        if (g) {
          g.drawImage(body,0,0);
          g.drawImage(lights,0,0,skin.width,skin.height);
          luminous=skin;
          firstLight=opened.current===lights ? -1850 : performance.now();
          opened.current=lights;
        }
      }
      ready=true;
      update();
    }).catch(() => {
      // The static artwork is kept underneath if a decoder is unavailable.
    });
    reduced.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    return () => {
      disposed=true;
      clearTimeout(id);
      resize.disconnect();
      reduced.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);
    };
  },[paused,lights]);
  return <div className="whale">
    <canvas ref={ref} aria-hidden="true"/><img src={still} alt=""/>
    <button type="button" className="whale-touch" aria-label="轻触星鲸，点亮星光" title="轻触星鲸" onClick={greet}/>
    {echo && <span className="whale-echo" aria-hidden="true" key={echo.id} style={{left:echo.left,top:echo.top}}>
      <b/>
      {Array.from({length:18},(_,i) => <i key={i} style={{
        rotate:`${i*20+echo.id%20}deg`,
        animationDelay:`${i%4*43}ms`,
        animationDuration:`${720+(i*137)%380}ms`,
      }}/>)}
    </span>}
  </div>;
}
