import { useQuality, watchVisibility } from '../lib/performance';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import heroRefineryImg from '../assets/images/hero_refinery_night_1798685141088.jpg';
import sealImg from '../assets/images/aetheris_seal_crimson_1798686229374.jpg';

export interface Episode { id: string; title: string; url: string; }
interface DossierCard {
  code: string;
  title: string;
  image: string;
  episode?: Episode;
}

const DOSSIER_CARDS: DossierCard[] = [
  {
    code: 'AE-01',
    title: 'Golden Report',
    image: '/red-release/assets/aetheris/golden_report_cover_0.webp',
  },
  {
    code: 'MP-02',
    title: 'MindPrint',
    image: '/red-release/assets/aetheris/mindprint_opening_screen_1.webp',
  },
  {
    code: 'LK-03',
    title: 'Leak Scan',
    image: '/red-release/assets/aetheris/two_minute_leak_scan_0.webp',
  },
  {
    code: 'CM-04',
    title: 'Command Ecosystem',
    image: '/red-release/assets/aetheris/aetheris_command_sign_in_0.webp',
  },
  {
    code: 'EP-05',
    title: 'Extraordinary Podcast',
    image: '/red-release/assets/aetheris/youtube_thumbnail_1.webp',
  },
  {
    code: 'RF-06',
    title: 'Systems Forensics',
    image: heroRefineryImg,
  },
  {
    code: 'SL-07',
    title: 'Aetheris Seal',
    image: sealImg,
  },
];

const ASCII_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*+=/:;<>[]{}';

const generateAscii = (cols: number, rows: number): string => {
  let out = '';
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) {
      line += ASCII_CHARS[Math.floor(Math.random() * ASCII_CHARS.length)];
    }
    out += line + '\n';
  }
  return out;
};

/**
 * Horizontal forensic dossier card stream passing through a central crimson scanner beam.
 * Crossing cards clip in real time to reveal scrambling ASCII telemetry on the scanned side,
 * accompanied by ambient drift particles and laser burst sparks. Pure Canvas2D (no WebGL overhead).
 */
export const ScannerCardStream: React.FC<{videos?:Episode[]; onSelectVideo?:(v:Episode)=>void; channelUrl?:string; externalPaused?:boolean}> = ({videos,onSelectVideo,channelUrl,externalPaused=false}) => {
  const quality=useQuality();
  // The video-to-code beam is a signature interaction, not optional decoration.
  // Keep it on every performance tier; only the user's motion preference disables it.
  const [reducedMotion,setReducedMotion]=useState(()=>typeof window!=='undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReducedMotion(mq.matches);
    mq.addEventListener('change',update);
    return()=>mq.removeEventListener('change',update);
  },[]);
  const source = useMemo(() => videos?.map((episode,i) => ({code:"EP-"+String(i+1).padStart(2,"0"),title:episode.title,image:"https://i.ytimg.com/vi/"+episode.id+"/hqdefault.jpg",episode})) || DOSSIER_CARDS,[videos]);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardLineRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalAscii = useRef<Map<number, string>>(new Map());

  const [isPaused, setIsPaused] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = isPaused || externalPaused;
  }, [isPaused,externalPaused]);

  const cards = useMemo(() => {
    const repeated = reducedMotion?source:[...source,...source,...source];
    return repeated.map((item, id) => ({
      ...item,
      id,
      ascii: generateAscii(46, 17),
    }));
  }, [source,reducedMotion]);

  const stateRef = useRef({
    pos: 0,
    velocity: 68,
    baseVelocity: 62,
    direction: -1,
    dragging: false,
    lastX: 0,
    lastTime: 0,
    dragDistance: 0,
    cardW: 320,
    gap: 36,
    scanning: false,
  });

  const flipDirection = useCallback(() => {
    stateRef.current.direction *= -1;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const cardLine = cardLineRef.current;
    const canvas = canvasRef.current;
    if (!container || !cardLine || !canvas || reducedMotion) {if(cardLine)cardLine.style.transform='none';return;}

    const decorative=quality==='full';
    const ctx = decorative ? canvas.getContext('2d') : null;

    cards.forEach((c) => originalAscii.current.set(c.id, c.ascii));

    let width = container.offsetWidth;
    let height = container.offsetHeight;
    // Cache element refs and geometry; avoid measuring every card on every frame.
    const views=Array.from(cardLine.querySelectorAll<HTMLElement>('.ae-scan-card')).map(wrapper=>({
      wrapper,normal:wrapper.querySelector<HTMLElement>('.ae-scan-normal'),
      ascii:wrapper.querySelector<HTMLElement>('.ae-scan-ascii'),
      pre:wrapper.querySelector<HTMLElement>('.ae-scan-ascii pre'),clip:-1,
    }));
    let gap=0,cardWidth=0;

    const resize = () => {
      width = container.offsetWidth;
      height = container.offsetHeight;
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=ctx?Math.floor(width*dpr):1;
      canvas.height=ctx?Math.floor(height*dpr):1;
      canvas.style.width=ctx?`${width}px`:'1px';
      canvas.style.height=ctx?`${height}px`:'1px';
      ctx?.setTransform(dpr,0,0,dpr,0,0);
      cardWidth=views[0]?.wrapper.offsetWidth || (window.innerWidth<640?(videos?256:248):320);
      gap=parseFloat(getComputedStyle(cardLine).columnGap)||(window.innerWidth<640?(videos?22:24):(videos?32:36));
      stateRef.current.cardW=cardWidth;
      stateRef.current.gap=gap;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Ambient floating dust + vertical laser sparks
    const ambient = Array.from({ length: 70 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.random() * 0.35 + 0.12,
      r: Math.random() * 1.4 + 0.4,
      a: Math.random() * 0.45 + 0.12,
    }));

    const sparks: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      life: number;
      decay: number;
      crimson: boolean;
    }> = [];

    const spawnSpark = () => ({
      x: width / 2 + (Math.random() - 0.5) * 4,
      y: height * 0.1 + Math.random() * (height * 0.8),
      vx: (Math.random() * 1.8 + 0.35) * (Math.random() > 0.3 ? 1 : -1),
      vy: (Math.random() - 0.5) * 0.7,
      r: Math.random() * 1.5 + 0.5,
      life: 1,
      decay: Math.random() * 0.024 + 0.01,
      crimson: Math.random() > 0.32,
    });

    if(decorative) for (let i = 0; i < 120; i++) sparks.push(spawnSpark());

    const scrambleTimers = new Set<number>();
    const triggerScramble = (pre: HTMLElement, id: number) => {
      if (pre.dataset.scrambling === '1') return;
      pre.dataset.scrambling = '1';
      let count = 0;
      const orig = originalAscii.current.get(id) || '';
      const t = window.setInterval(() => {
        pre.textContent = generateAscii(46, 17);
        count++;
        if (count >= (decorative?7:3)) {
          window.clearInterval(t);
          scrambleTimers.delete(t);
          pre.textContent = orig;
          delete pre.dataset.scrambling;
        }
      }, decorative?42:105);
      scrambleTimers.add(t);
    };

    const getClientX = (e: MouseEvent | TouchEvent) =>
      'touches' in e ? e.touches[0]?.clientX ?? 0 : e.clientX;

    const onDown = (e: MouseEvent | TouchEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.dragDistance=0;
      stateRef.current.lastX = getClientX(e);
    };
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!stateRef.current.dragging) return;
      const x = getClientX(e);
      const dx = x - stateRef.current.lastX;
      stateRef.current.lastX = x;
      stateRef.current.pos += dx;
      stateRef.current.dragDistance += Math.abs(dx);
      stateRef.current.velocity = Math.max(30, Math.min(260, Math.abs(dx) * 14));
      stateRef.current.direction = dx >= 0 ? 1 : -1;
    };
    const onUp = () => {
      stateRef.current.dragging = false;
    };

    cardLine.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    cardLine.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    let raf = 0;
    stateRef.current.lastTime = performance.now();

    let visible=false;
    let lastRender=0;
    const loop = (now: number) => {
      raf=0;
      if(!visible)return;
      if(lastRender && now-lastRender<(decorative?14:30)){raf=requestAnimationFrame(loop);return;}
      lastRender=now;
      const dt = Math.min(0.1, (now - stateRef.current.lastTime) / 1000);
      stateRef.current.lastTime = now;

      const s = stateRef.current;
      const singleSetWidth = source.length * (s.cardW + s.gap);

      if (!pausedRef.current && !s.dragging) {
        if (s.velocity > s.baseVelocity) {
          s.velocity *= 0.96;
        }
        s.pos += s.velocity * s.direction * dt;
      }

      if(singleSetWidth>0) s.pos=-(((-s.pos%singleSetWidth)+singleSetWidth)%singleSetWidth);

      cardLine.style.transform = `translate3d(${s.pos}px, 0, 0)`;

      // Beam clipping uses cached card width/gap and translated position.
      // Only touch cards visible on screen. Clip values are quantized by pixels,
      // so the fully decoded/unscanned cards do not receive redundant writes.
      const beamX=width/2;
      const stride=cardWidth+gap;
      const first=Math.max(0,Math.floor(-s.pos/stride));
      const last=Math.min(views.length-1,Math.ceil((width-s.pos)/stride));
      let hit=false;
      for(let idx=first;idx<=last;idx++){
        const v=views[idx];
        if(!v?.normal||!v.ascii)continue;
        const left=s.pos+idx*stride;
        const right=left+cardWidth;
        const crossing=left<beamX+6&&right>beamX-6;
        if(crossing){
          hit=true;
          if(v.pre && v.wrapper.dataset.scanned!=='1' && quality!=='lite')triggerScramble(v.pre,idx);
          v.wrapper.dataset.scanned='1';
        }else delete v.wrapper.dataset.scanned;
        const clip=Math.round(Math.max(0,Math.min(100,(beamX-left)/cardWidth*100))*10)/10;
        if(v.clip!==clip){
          v.clip=clip;
          v.normal.style.clipPath=`inset(0 0 0 ${clip}%)`;
          v.ascii.style.clipPath=`inset(0 ${100-clip}% 0 0)`;
        }
      }

      if (hit !== s.scanning) {
        s.scanning = hit;
        setIsScanning(hit);
      }

      // Particles are optional; the card-to-code reveal is not.
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        for (const p of ambient) {
          p.x += p.vx;
          if (p.x > width + 8) p.x = -8;
          ctx.globalAlpha = p.a;
          ctx.fillStyle = '#f6efe4';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        const targetSparks = hit ? 240 : 95;
        while (sparks.length < targetSparks) sparks.push(spawnSpark());
        while (sparks.length > targetSparks) sparks.pop();

        for (const sp of sparks) {
          sp.x += sp.vx * (hit ? 1.45 : 1);
          sp.y += sp.vy;
          sp.life -= sp.decay;
          if (sp.life <= 0 || sp.x < 0 || sp.x > width) {
            Object.assign(sp, spawnSpark());
          }
          ctx.globalAlpha = Math.max(0, sp.life * (hit ? 0.95 : 0.55));
          ctx.fillStyle = sp.crimson ? '#ff3a2e' : '#f6efe4';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(loop);
    };
    const clearScrambles=()=>{
      scrambleTimers.forEach(id=>window.clearInterval(id));
      scrambleTimers.clear();
      views.forEach((v,idx)=>{if(v.pre){v.pre.textContent=originalAscii.current.get(idx)||'';delete v.pre.dataset.scrambling;}delete v.wrapper.dataset.scanned;});
    };
    const unwatch=watchVisibility(container,v=>{visible=v;cancelAnimationFrame(raf);raf=0;if(v){lastRender=0;stateRef.current.lastTime=performance.now();raf=requestAnimationFrame(loop);}else clearScrambles();});

    return () => {
      unwatch();
      cancelAnimationFrame(raf);
      clearScrambles();
      cardLine.querySelectorAll<HTMLElement>('.ae-scan-normal,.ae-scan-ascii').forEach(el=>{el.style.clipPath='';});
      ctx?.clearRect(0,0,width,height);
      ro.disconnect();
      cardLine.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      cardLine.removeEventListener('touchstart', onDown);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [cards,source.length,videos,quality,reducedMotion]);

  return (
    <section
      aria-label={videos ? "Forensic Episode Beam" : "Forensic dossier scanner stream"}
      className={videos ? "relative z-20 w-full overflow-hidden pt-2 pb-8 sm:pb-10" : "relative w-full bg-[#060606] border-t border-[#f6efe4]/15 py-12 sm:py-16 overflow-hidden"}
    >
      {/* Top control bar */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-tactical text-[11px] tracking-[0.22em] text-[#e81911] uppercase mb-2">
            {videos ? "Forensic Episode Beam" : "Live Dossier Stream"}
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f6efe4]">
            {videos ? reducedMotion?"Scroll or select an episode to watch":"Drag to scrub or click any episode to watch" : "Drag or watch files pass the forensic beam."}
          </h3>
        </div>
        <div className="flex items-center gap-2.5">
          {!reducedMotion&&<>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="px-3.5 py-1.5 border border-[#f6efe4]/28 hover:border-[#f6efe4] font-tactical text-[11px] uppercase tracking-[0.12em] text-[#f6efe4] transition-colors"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={flipDirection}
            className="px-3.5 py-1.5 border border-[#f6efe4]/28 hover:border-[#e81911] font-tactical text-[11px] uppercase tracking-[0.12em] text-[#f6efe4] transition-colors"
          >
            Reverse
          </button>
          </>}
          {channelUrl&&<a href={channelUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-[#c8120d] text-white font-tactical text-xs uppercase">Open Channel ↗</a>}
        </div>
      </div>

      {/* Scanner viewport */}
      <div
        ref={containerRef}
        data-episode-quality={reducedMotion?"reduced":quality}
        tabIndex={reducedMotion?0:undefined}
        aria-label={reducedMotion?'Scrollable episodes':undefined}
        className={videos ? "relative w-full h-[232px] sm:h-[268px] flex items-center overflow-hidden bg-[#060606]/58 border-y border-[#f6efe4]/16 select-none" : "relative w-full h-[210px] sm:h-[260px] flex items-center overflow-hidden bg-[#050505] select-none"}
      >
        {/* Ambient + laser burst particle canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={quality==='full'?'pointer-events-none absolute inset-0 z-10':'hidden'}
        />

        {/* Central crimson forensic scanner beam */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] z-30 transition-opacity duration-200 ${
            isScanning ? 'opacity-100' : 'opacity-65'
          }`}
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, #ff3a2e 18%, #f6efe4 50%, #ff3a2e 82%, transparent 100%)',
            boxShadow: isScanning
              ? '0 0 18px 4px rgba(232,25,17,0.9), 0 0 38px 8px rgba(232,25,17,0.45)'
              : '0 0 10px 2px rgba(232,25,17,0.55)',
          }}
        />

        {/* Horizontal draggable card stream */}
        <div
          ref={cardLineRef}
          className={videos ? "relative z-20 flex items-center gap-[22px] sm:gap-[32px] will-change-transform cursor-grab active:cursor-grabbing" : "relative z-20 flex items-center gap-[24px] sm:gap-[36px] will-change-transform cursor-grab active:cursor-grabbing"}
        >
          {cards.map((card) => (
            <button key={card.id} type="button" aria-label={card.title} onClick={()=>{if(card.episode && (reducedMotion||stateRef.current.dragDistance<=8))onSelectVideo?.(card.episode);}}
              className={videos ? "ae-scan-card group relative w-[256px] sm:w-[320px] h-[206px] sm:h-[246px] shrink-0 text-left focus-visible:ring-2 focus-visible:ring-[#e81911]" : "ae-scan-card relative w-[248px] sm:w-[320px] h-[160px] sm:h-[202px] shrink-0"}>
              {/* Scanned side: scrambling crimson/cream ASCII code */}
              <div className="ae-scan-ascii absolute inset-0 overflow-hidden bg-[#0d0505] border border-[#e81911]/55 rounded-[4px] p-2.5">
                <pre className="m-0 font-mono text-[9.5px] sm:text-[10.5px] leading-[12px] text-[#ff5b52]/85 whitespace-pre overflow-hidden select-none">
                  {card.ascii}
                </pre>
                <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between font-tactical text-[9.5px] uppercase tracking-[0.14em] text-[#f6efe4] bg-[#060606]/85 px-2 py-1 border-t border-[#e81911]/60">
                  <span>{card.code}</span>
                  <span className="text-[#ff5b52]">{videos ? "DECODED // WATCH" : "DECODED"}</span>
                </div>
              </div>

              {/* Unscanned side: crisp visual dossier card */}
              <div className="ae-scan-normal absolute inset-0 overflow-hidden rounded-[4px] border border-[#f6efe4]/24 bg-[#0b0a0a] shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
                <img
                  src={card.image}
                  alt={card.title}
                  draggable={false} loading="lazy" referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale-[28%] contrast-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                {videos&&<span aria-hidden="true" className="absolute inset-0 flex items-center justify-center"><span className="bg-[#c8120d]/90 border border-white/40 px-3 py-2 text-white">▶</span></span>}
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="font-brand text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] text-[#f6efe4] truncate">
                    {card.title}
                  </span>
                  <span className="font-tactical text-[10px] tracking-[0.12em] text-[#ff5b52] shrink-0">
                    {card.code}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
