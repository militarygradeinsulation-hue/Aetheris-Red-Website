import { useSyncExternalStore, useEffect, useState, type RefObject } from 'react';

export type Quality = 'full' | 'balanced' | 'lite';
const subscribers = new Set<() => void>();
let quality: Quality = 'full';
let reducedMotion = false;
let measured: Quality = 'full';
const rank: Record<Quality,number> = {full:0,balanced:1,lite:2};
const worse = (a: Quality,b: Quality): Quality => rank[a]>=rank[b]?a:b;

/** Frame timing is local only. Keep a downgraded tier for the page session,
 * avoiding oscillation when scrolling between light and heavy content. */
export function nextQuality(current: Quality, frameTimes: number[], slowWindows: number) {
  if (frameTimes.length < 3) return {quality:current,slowWindows:0};
  const mean=frameTimes.reduce((a,b)=>a+b,0)/frameTimes.length;
  const late=frameTimes.filter(ms=>ms>28).length/frameTimes.length;
  const slow=mean>25 || late>.28;
  const windows=slow?slowWindows+1:0;
  if (windows<2 || current==='lite') return {quality:current,slowWindows:windows};
  return {quality:current==='full'?'balanced' as const:'lite' as const,slowWindows:0};
}

export function initialQuality(deviceMemory?:number, logicalCores?:number, saveData=false):Quality {
  if (saveData || (deviceMemory!==undefined && deviceMemory<=2)) return 'lite';
  return (deviceMemory!==undefined && deviceMemory<=4) || (logicalCores!==undefined && logicalCores<=4) ? 'balanced':'full';
}
export const subscribeQuality=(cb:()=>void)=>{subscribers.add(cb);return()=>subscribers.delete(cb);};
export const getQuality=()=>quality;
export const useQuality=()=>useSyncExternalStore(subscribeQuality,getQuality,()=> 'full' as Quality);

function publish() {
  const next=reducedMotion?'lite':measured;
  document.documentElement.dataset.quality=next;
  if (next===quality)return;
  quality=next;
  subscribers.forEach(cb=>cb());
}

export function startPerformanceGovernor() {
  const nav = navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
  measured=initialQuality(nav.deviceMemory,nav.hardwareConcurrency,!!nav.connection?.saveData);
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMotion=()=>{reducedMotion=motion.matches;publish();};
  onMotion();
  motion.addEventListener('change',onMotion);
  let raf=0,last=0,start=0,slowWindows=0,frames:number[]=[];
  const reset=()=>{last=0;start=0;frames=[];slowWindows=0;};
  const tick=(t:number)=>{
    if(document.hidden){raf=0;reset();return;}
    if(!start)start=t;
    if(last && t>last)frames.push(Math.min(t-last,250));
    last=t;
    if(t-start>=900) {
      const result=nextQuality(measured,frames,slowWindows);
      measured=worse(measured,result.quality);slowWindows=result.slowWindows;
      publish();frames=[];start=t;
    }
    raf=measured==='lite'?0:requestAnimationFrame(tick);
  };
  const visibility=()=>{
    cancelAnimationFrame(raf);raf=0;reset();
    document.documentElement.classList.toggle('ae-page-hidden',document.hidden);
    if(!document.hidden && measured!=='lite')raf=requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange',visibility);
  visibility();
  return()=>{cancelAnimationFrame(raf);motion.removeEventListener('change',onMotion);document.removeEventListener('visibilitychange',visibility);};
}

/** Defer expensive initialization until near the viewport; render only while visible. */
export function useNearViewport(ref: RefObject<HTMLElement|null>, margin='200px') {
  const [near,setNear]=useState(false);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    if(typeof IntersectionObserver==='undefined'){setNear(true);return;}
    const io=new IntersectionObserver(e=>setNear(e.some(x=>x.isIntersecting)),{rootMargin:margin});
    io.observe(el);return()=>io.disconnect();
  },[ref,margin]);
  return near;
}
export function watchVisibility(el:Element, cb:(visible:boolean)=>void) {
  let inView=typeof IntersectionObserver==='undefined';
  const sync=()=>cb(inView&&!document.hidden);
  const io=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
    inView=entries.some(e=>e.isIntersecting);sync();
  },{threshold:0.01});
  io?.observe(el);
  document.addEventListener('visibilitychange',sync);
  sync();
  return()=>{io?.disconnect();document.removeEventListener('visibilitychange',sync);};
}
