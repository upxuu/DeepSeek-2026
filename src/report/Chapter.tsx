import { createContext, useContext, useRef, type ReactNode } from 'react';
import { useReveal } from '../lib/useReveal';

const ChapterCtx = createContext(false);
export const useChapterShow = () => useContext(ChapterCtx);

export function Chapter({id,index,children,className = ''}: {id:string; index:number; children:ReactNode; className?:string}) {
  const ref = useRef<HTMLElement>(null);
  const shown = useReveal(ref, {threshold:.13});
  const visible = useReveal(ref, {threshold:.01, once:false});
  return <section ref={ref} id={id} data-chapter={index} className={`chapter ${className} ${shown ? 'shown' : ''} ${visible ? '' : 'still'}`}>
    <ChapterCtx.Provider value={shown}>
      <div className="chapter-inner">{children}</div>
    </ChapterCtx.Provider>
  </section>;
}

export function ChapterHead({kicker,title,lead}: {kicker:string; title:ReactNode; lead?:ReactNode}) {
  return <div className="story">
    <div className="kicker">{kicker}</div><h2>{title}</h2>
    {lead && <p>{lead}</p>}
  </div>;
}

export function Readings({items}: {items: [string, ReactNode][]}) {
  return <dl className="readings">{items.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>;
}
