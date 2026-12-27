import { useLayoutEffect, type RefObject } from 'react';
import { clamp } from '../lib/format';

type Pose = [x: number, y: number, scale: number, angle: number, opacity: number];

// The same whale travels between these positions. Units are viewport percentages,
// except for scale (relative to the opening illustration) and rotation in degrees.
const wide: Pose[] = [
  [68,38,1,0,1], [72,47,.94,-9,1], [68,50,.43,-4,.52],
  [30,33,.36,9,.71], [18,76,.32,-14,.63], [76,17,.39,7,.68],
  [49,72,.48,11,.34], [72,47,.41,-7,1], [25,77,.31,-11,.72],
  [80,33,.4,13,.62], [26,18,.4,7,.77], [68,38,1,0,1],
];
const narrow: Pose[] = [
  [50,49,1,0,1], [50,28,.9,-7,1], [77,48,.52,6,.31],
  [25,38,.47,6,.57], [70,77,.36,-9,.45], [79,15,.35,8,.69],
  [29,68,.49,-11,.35], [50,72,.47,-9,1], [74,23,.34,4,.55],
  [80,38,.4,8,.6], [25,65,.56,2,.33], [50,49,1,0,1],
];

function ease(n: number) {
  const t = clamp(n, 0, 1);
  return t * t * (3 - 2 * t);
}

// Emit along the path travelled, rather than once per frame. Fast jumps skip
// the trail, and the browser retires each spark without an idle animation loop.
function makeWake(layer: HTMLElement, limit: () => number) {
  let last: [number, number] | undefined;
  return (x: number, y: number) => {
    const [px,py] = last ?? [x,y];
    const distance = Math.hypot(x-px,y-py);
    if (last && distance < 13) return;
    last = [x,y];
    if (!distance || distance > innerWidth*.38 || document.hidden) return;
    const count = Math.min(5, Math.ceil(distance/22));
    for (let i=0;i<count && layer.childElementCount<limit();i++) {
      const spark = document.createElement('i');
      const t = i/count;
      spark.style.left = `${px+(x-px)*t+Math.random()*44-22}px`;
      spark.style.top = `${py+(y-py)*t+Math.random()*28-14}px`;
      layer.append(spark);
      const animation = spark.animate([
        { opacity:0,transform:'scale(.3)' },
        { opacity:.94,transform:'scale(1)',offset:.18 },
        { opacity:0,transform:`translate(${Math.random()*54-27}px,${-18-Math.random()*60}px) scale(.1)` },
      ],{duration:800+Math.random()*800,easing:'ease-out'});
      animation.onfinish = () => spark.remove();
    }
  };
}

export function useJourney(ref: RefObject<HTMLDivElement | null>, stage: string) {
  useLayoutEffect(() => {
    const root = ref.current!;
    const layer = (name: string) => root.querySelector<HTMLElement>(`.${name}`)!;
    const compact = matchMedia('(max-width: 800px), (max-aspect-ratio: 4/5)');
    const sky = layer('sky');
    const whale = layer('passenger');
    const wake = layer('wake');
    const emit = makeWake(wake, () => compact.matches ? 28 : 48);
    const shallow = layer('shallow');
    const twilight = layer('twilight');
    const abyss = layer('abyss');
    const dust = layer('dust');
    const school = layer('school');
    const vistas = [
      { el:layer('ruins'), begin:1.3, end:2.75, amount:1 },
      { el:layer('aurora'), begin:3, end:4.1, amount:1 },
      { el:layer('garden'), begin:4.04, end:5.06, amount:.98 },
      { el:layer('medusae'), begin:5.08, end:6.06, amount:1 },
      { el:layer('lanterns'), begin:7.12, end:9.04, amount:.97 },
    ];
    const chapters = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const isReport = stage === 'report';
    const start = performance.now();
    let frame = 0;
    let fallback = 0;
    let whaleWidth = 0;
    let stops: number[] = [];
    let sonar: Pose | undefined;
    let cover: Pose | undefined;
    let travel = 0;
    let lastDraw = 0;

    const draw = (now: number) => {
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      frame = 0;
      if (document.hidden) return;
      const mobile = compact.matches;
      const poses = mobile ? narrow : wide;
      const still = reduced.matches || root.classList.contains('paused');
      const entry = still ? 1 : ease((now-start)/1450);
      const scroll = window.scrollY;
      // Measure actual chapter centers, not an assumed fixed screen height. Opening
      // a detail panel or rotating the phone changes the length of the journey.
      let p = stage === 'analyzing' ? .65 : 0;
      if (isReport) {
        let target = 0;
        for (let i=1; i<stops.length; i++) {
          if (scroll <= stops[i-1]) break;
          target += clamp((scroll-stops[i-1])/Math.max(1,stops[i]-stops[i-1]),0,1);
        }
        // Let the scenery coast briefly after the text stops. Snap on long
        // jumps so restoring a scroll position never replays the whole voyage.
        const gap = target - travel;
        if (still || Math.abs(gap) < .0005 || Math.abs(gap) > .85) {
          travel = target;
        } else {
          travel += gap * (1 - Math.exp(-clamp(now-lastDraw,1,32)/78));
          schedule();
        }
        lastDraw = now;
        p = entry + travel;
        if (entry < 1) schedule();
      }
      const index = Math.min(Math.floor(p),poses.length-2);
      const at = (i: number) => (i === 7 && sonar) || (i === 1 && cover) || poses[i];
      const a = at(index), b = at(index+1);
      const t = ease(p-index);
      const [x,y,scale,angle,opacity] = a.map((v,i) => v+(b[i]-v)*t);
      const depth = ease(p) * (1-ease((p-9.75)/1.25));
      const drift = still ? 0 : Math.sin((p-index)*Math.PI);
      const offset = Math.sin(index*2)*drift;
      const heading = (angle+offset*9)*Math.PI/180;
      const tail = whaleWidth*scale*.31;
      if (isReport && !still) {
        emit(x*innerWidth/100+tail*Math.cos(heading),(y+offset*9)*innerHeight/100+tail*Math.sin(heading));
      }
      whale.style.transform = `translate3d(${x}vw,${y+offset*9}vh,0) rotate(${angle+offset*9}deg) scale(${scale})`;
      whale.style.opacity = String(opacity);
      const position = still ? 0 : p;
      sky.style.opacity = String(1-depth);
      sky.style.transform = `translate3d(0,${still ? 0 : -depth*41}%,0)`;
      sky.style.filter = p>9.75 ? `hue-rotate(${(1-depth)*24}deg) saturate(.85)` : '';
      sky.style.visibility = depth===1 ? 'hidden' : 'visible';
      shallow.style.transform = `scale(1.18) translate3d(${6*Math.sin(position*.61)}%,${6*Math.cos(position*.67)}%,0)`;
      twilight.style.opacity = String(ease((p-1.1)/2)*(1-ease((p-8.3)/2.1)));
      twilight.style.transform = `scale(1.22) translate3d(${7*Math.sin(position*.53)}%,${7*Math.cos(position*.6)}%,0)`;
      abyss.style.opacity = String(ease((p-3.8)/1.65)*(1-ease((p-6)/1.3))+ease((p-7)/1.25)*(1-ease((p-8.25)/1.5)));
      abyss.style.transform = `scale(1.15) translate3d(${5*Math.cos(position*.67)}%,${5*Math.sin(position*.76)}%,0)`;
      for (const {el,begin,end,amount} of vistas) {
        const blend = ease((p-begin)/.88)*(1-ease((p-end)/.94));
        el.style.visibility = blend > 0 ? 'visible' : 'hidden';
        if (blend === 0) continue;
        el.style.opacity = String(amount * blend);
        const pan = still ? 0 : clamp((p-begin)/(end-begin+1),0,1)-.5;
        el.style.transform = `translate3d(${pan*4}%,${pan*-7}%,0) scale(${1.095+pan*.09})`;
      }
      school.style.transform = `translate3d(${49+37*Math.cos(position*1.4)}vw,${45+23*Math.sin(position*2)}vh,0)`;
      school.style.opacity = String(depth * (1-ease(p-7)));
      dust.style.transform = `translateY(${-position*6}vh)`;
    };
    const schedule = () => {
      if (frame || document.hidden) return;
      frame = requestAnimationFrame(draw);
      fallback = window.setTimeout(() => draw(performance.now()),45);
    };
    const measure = () => {
      const max = document.documentElement.scrollHeight-innerHeight;
      stops = chapters.map((el,i) => {
        if (i === 0) return 0;
        if (i === chapters.length-1) return max;
        const rect = el.getBoundingClientRect();
        return rect.top+scrollY+(rect.height-innerHeight)/2;
      });
      const anchor = (name: string, index: number, width: number): Pose | undefined => {
        const target = document.querySelector<HTMLElement>(name);
        if (!target) return;
        const rect = target.getBoundingClientRect();
        return [(rect.left+rect.width/2)*100/innerWidth,(rect.top+scrollY+rect.height/2-stops[index])*100/innerHeight,
          rect.width*width/Math.max(1,whale.offsetWidth),-7,1];
      };
      sonar = anchor('.sonar',6,.86);
      cover = anchor('.swim',0,1);
      schedule();
    };
    document.addEventListener('visibilitychange',measure);
    measure();
    const observer = new ResizeObserver(measure);
    chapters.forEach(el => {
      observer.observe(el);
      el.querySelectorAll('.sonar, .swim').forEach(anchor => observer.observe(anchor));
    });
    window.addEventListener('resize',measure);
    window.addEventListener('scroll',schedule,{passive:true});
    reduced.addEventListener('change',schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      wake.replaceChildren();
      observer.disconnect();
      document.removeEventListener('visibilitychange',measure);
      window.removeEventListener('resize',measure);
      window.removeEventListener('scroll',schedule);
      reduced.removeEventListener('change',schedule);
    };
  },[ref,stage]);
}
