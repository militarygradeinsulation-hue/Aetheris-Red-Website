import { getQuality, subscribeQuality, watchVisibility } from './performance';
/* Aetheris pixel-dissolve canvas engine (adapted faithfully from the concept bundle). */

const GLYPHS: Record<string, number[]> = {
  A: [16, 0, 960, 960, 2016, 2016, 3696, 3696, 3128, 7224, 7196, 16380, 16382, 30734, 28679, 57351, 0],
  B: [14, 0, 16376, 16380, 14398, 14350, 14350, 16380, 16382, 14366, 14343, 14343, 14343, 14366, 16382, 16376, 0],
  C: [14, 0, 508, 2046, 3998, 7680, 15360, 14336, 14336, 14336, 14336, 15360, 7680, 3999, 2047, 508, 0],
  D: [14, 0, 16352, 16376, 14460, 14366, 14350, 14343, 14343, 14343, 14343, 14350, 14366, 14460, 16376, 16352, 0],
  E: [12, 0, 4095, 4095, 3584, 3584, 3584, 4094, 4094, 3584, 3584, 3584, 3584, 3584, 4095, 4095, 0],
  F: [13, 0, 8191, 8191, 7168, 7168, 7168, 7168, 8188, 8188, 7168, 7168, 7168, 7168, 7168, 7168, 0],
  G: [16, 0, 2032, 8188, 15928, 30720, 61440, 57344, 57599, 57599, 57351, 61447, 30734, 15996, 8184, 2032, 0],
  H: [14, 0, 14343, 14343, 14343, 16383, 16383, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 0],
  I: [3, 0, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 0],
  J: [5, 0, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7],
  K: [13, 0, 7183, 7198, 7228, 7288, 7408, 7648, 8128, 8160, 8176, 7792, 7288, 7228, 7198, 7183, 0],
  L: [11, 0, 1792, 1792, 1792, 1792, 1792, 1792, 1792, 1792, 1792, 1792, 1792, 2047, 2047, 2047, 0],
  M: [16, 0, 57359, 61471, 63551, 64639, 65271, 61415, 59335, 58247, 57607, 57351, 57351, 57351, 57351, 57351, 0],
  N: [14, 0, 15367, 16135, 16327, 16359, 14847, 14463, 14367, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 0],
  O: [16, 0, 2016, 8184, 15996, 28702, 61454, 57351, 57351, 57351, 57351, 61454, 28702, 15996, 8184, 2016, 0],
  P: [13, 0, 8184, 8190, 7198, 7175, 7175, 7175, 7175, 7198, 8190, 8184, 7168, 7168, 7168, 7168, 0],
  Q: [16, 0, 2016, 8184, 15996, 28702, 61454, 57351, 57351, 57351, 57831, 61694, 30846, 15996, 8190, 2031, 0],
  R: [13, 0, 8184, 8190, 7198, 7175, 7175, 7175, 7175, 7198, 8190, 8184, 7228, 7196, 7182, 7183, 0],
  S: [15, 0, 4080, 16382, 32380, 28672, 28672, 31228, 16382, 8159, 7, 7, 24583, 32318, 32764, 4080, 0],
  T: [13, 0, 8191, 8191, 224, 224, 224, 224, 224, 224, 224, 224, 224, 224, 224, 224, 0],
  U: [14, 0, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 14343, 15374, 7998, 4092, 1008, 0],
  V: [15, 0, 28679, 14350, 14350, 7196, 7196, 7196, 3640, 3640, 1904, 1904, 992, 992, 992, 448, 0],
  W: [22, 0, 3685255, 1850119, 1851150, 925454, 925212, 986652, 466492, 466488, 237368, 244592, 130032, 127968, 61920, 57792, 0],
  X: [15, 0, 14350, 7198, 7740, 3896, 2032, 992, 992, 992, 2032, 1904, 3640, 7740, 15390, 30735, 0],
  Y: [14, 0, 14343, 7175, 7694, 3598, 3868, 1820, 952, 1008, 496, 480, 224, 224, 224, 224, 0],
  Z: [13, 0, 8191, 8190, 30, 60, 120, 112, 224, 480, 960, 896, 1792, 3840, 8191, 8191, 0],
  '?': [13, 0, 1016, 8190, 3999, 7, 15, 510, 508, 448, 448, 0, 0, 480, 480, 480, 0],
  '.': [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 15, 15, 15, 0],
};

const ROWS = 16;

function hash(i: number, b: number): number {
  let h = (Math.imul(i, 374761393) + Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function composeWord(text: string): { cells: number[]; cols: number } {
  const cells: number[] = [];
  let x = 0;
  for (const ch of text.toUpperCase()) {
    const g = GLYPHS[ch];
    if (!g) {
      x += 7;
      continue;
    }
    const w = g[0];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < w; c++) {
        if (Math.floor(g[r + 1] / 2 ** (w - 1 - c)) % 2) {
          cells.push(x + c, r);
        }
      }
    }
    x += w + 2;
  }
  return { cells, cols: Math.max(1, x - 2) };
}

export interface DissolveOptions {
  host: HTMLElement;
  field: HTMLCanvasElement;
  word?: HTMLCanvasElement | null;
  marks?: HTMLCanvasElement | null;
  text?: string;
  color?: string;
  dark?: string;
  ink?: string;
  start?: number;
  span?: number;
  pixel?: number;
  axis?: 'y' | 'x';
  wordWidth?: number;
  wordY?: number;
  wordX?: number | null;
  rest?: [number, number] | null;
  interactive?: boolean;
  intro?: boolean;
  clear?: number;
  showWordmarks?: boolean;
  showBeam?: boolean;
  restLabel?: string;
  showReticle?: boolean;
  onPointer?: (info: {
    x: number;
    y: number;
    normX: number;
    normY: number;
    gridLabel: string;
    inside: boolean;
  }) => void;
}

export interface DissolveController {
  rescan: () => void;
  setProgress: (p: number) => void;
  destroy: () => void;
}

export function createDissolveEngine(options: DissolveOptions): DissolveController {
  const cfg = {
    color: '#ab0b09',
    dark: '#0f0101',
    ink: '#f6efe4',
    start: 0.44,
    span: 0.19,
    pixel: 4,
    axis: 'y' as 'y' | 'x',
    text: '',
    wordWidth: 0.56,
    wordY: 0.61,
    wordX: null as number | null,
    rest: [0.715, 0.515] as [number, number] | null,
    interactive: true,
    intro: true,
    clear: 0.92,
    showWordmarks: true,
    showBeam: true,
    restLabel: 'B4',
    showReticle: true,
    ...options,
  };

  const { host, field, word, marks } = cfg;
  const f = field.getContext('2d');
  const wc = word ? word.getContext('2d') : null;
  const mc = marks ? marks.getContext('2d') : null;
  if (!f) {
    return { rescan: () => {}, setProgress: () => {}, destroy: () => {} };
  }

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const red = hexToRgb(cfg.color);
  const dk = hexToRgb(cfg.dark);
  const { cells, cols } = composeWord(cfg.text);

  let W = 0;
  let H = 0;
  let cw = 0;
  let chh = 0;
  let img: ImageData | null = null;
  let cell = 4;
  let box = { x: 0, y: 0 };
  let wob: number[] = [];

  let px = -1e5;
  let py = -1e5;
  let inside = false;
  let heat = 0;
  let last = performance.now();
  const t0 = performance.now();
  let sweepAt = -1e9;
  let raf = 0;
  let alive = true;
  let progress: number | null = null;
  let dpr = 1;
  let pixel = cfg.pixel;
  let lastQuality = getQuality();
  let lastFrame = 0;
  let lastPointerEmit = 0;
  let layoutDirty = true;
  let pointerDirty = false;

  const still = () => mq.matches || getQuality()==='lite';

  function layout() {
    W = Math.max(1, host.offsetWidth);
    H = Math.max(1, host.offsetHeight);
    pixel=cfg.pixel*(getQuality()==='full'?1:getQuality()==='balanced'?1.6:2.2);
    dpr=Math.min(getQuality()==='full'?1.5:1,window.devicePixelRatio || 1);
    cw = Math.ceil(W / pixel);
    chh = Math.ceil(H / pixel);
    field.width = cw;
    field.height = chh;
    field.style.width = `${cw * pixel}px`;
    field.style.height = `${chh * pixel}px`;
    img = f!.createImageData(cw, chh);

    const n = cfg.axis === 'y' ? cw : chh;
    wob = Array.from({ length: n }, (_, i) => {
      const u = i / n;
      return (
        0.028 * Math.sin(u * 11.4 + 1.5) +
        0.02 * Math.sin(u * 29.0 + 0.3) +
        0.014 * Math.sin(u * 77.0 + 2.7)
      );
    });

    for (const c of [word, marks]) {
      if (c) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
        c.style.width = `${W}px`;
        c.style.height = `${H}px`;
      }
    }

    const responsiveWidth = W < 640 ? 0.82 : W < 1024 ? 0.68 : cfg.wordWidth;
    cell = Math.max(1.5, Math.round(((W * responsiveWidth) / cols) * 2) / 2);
    box = {
      x: cfg.wordX === null ? (W - cols * cell) / 2 : W * cfg.wordX,
      y: H * cfg.wordY,
    };
  }

  function drawField(now: number, t: number) {
    if (!img) return;
    const startVal = progress === null ? cfg.start : progress;
    const intro = cfg.intro && !still() ? 1 - smooth(t / 1200) : 0;
    const sw = (now - sweepAt) / 900;
    const sy = sw < 1 ? sw * H : -1e4;
    const R = Math.max(85, Math.min(200, W * 0.135));
    const hot = heat > 0.002;
    const d = img.data;

    // Quantized 8-bit animation clock (~10 fps stepped motion for authentic retro flame feel)
    const flameStep = still() ? 0 : Math.floor(now / 110);
    const ft = flameStep * 0.24;
    const emberCol: [number, number, number] = [235, 34, 20];
    const sparkCol: [number, number, number] = [255, 86, 36];

    let i = 0;

    for (let y = 0; y < chh; y++) {
      for (let x = 0; x < cw; x++, i += 4) {
        const along = cfg.axis === 'y' ? (y + 0.5) / chh : 1 - (x + 0.5) / cw;
        const perp = cfg.axis === 'y' ? x : y;
        const baseW = wob[perp] || 0;

        // Subtle 8-bit flame lick undulating along the dissolve crest
        const lick = still()
          ? 0
          : 0.022 * Math.sin(perp * 0.23 - ft * 1.9) +
            0.014 * Math.sin(perp * 0.51 + ft * 2.8) +
            0.009 * (hash(perp, flameStep) - 0.5);

        const w = baseW + lick;
        let v = smooth((along + w - startVal + intro * 0.42) / cfg.span);
        const X = (x + 0.5) * pixel;
        const Y = (y + 0.5) * pixel;

        if (sy > -1e3) {
          const b = sy - Y;
          if (b > 0 && b < 80) {
            v = Math.max(v, (1 - b / 80) * 0.85);
          }
        }
        if (hot) {
          const q = Math.hypot(X - px, Y - py);
          if (q < R) {
            v -= heat * smooth(1 - q / R) * cfg.clear;
          }
        }

        // Scroll noise slightly along the flame direction so pixels visibly rise/lick like embers
        const drift = still() ? 0 : Math.floor(flameStep * (cfg.axis === 'y' ? 0.55 : 0.45));
        const nx = cfg.axis === 'y' ? x : x - drift;
        const ny = cfg.axis === 'y' ? y + drift : y;

        const n1 = hash(nx + ny * 4099, 1);
        const n2 = hash(x + y * 4099, 2);
        const n3 = hash(nx + ny * 4099, 3);
        const edgeFlicker = hash(x + y * 2053, flameStep);

        // Occasional floating 8-bit ember sparks just ahead of the dissolve crest
        const sparkZone = v > 0.01 && v < 0.42 && !still();
        const isSpark = sparkZone && edgeFlicker > 0.962;

        // Sharp transition density + subtle animated flicker near the edge only
        const stableBand = v > 0.86 || v <= 0.01;
        const on =
          isSpark ||
          (stableBand ? n2 < v * 1.08 : n1 * 0.65 + edgeFlicker * 0.35 < v * 1.08);

        // Color hierarchy: dark char debris -> deep print crimson -> bright 8-bit flame tongue -> rare ember spark
        const darkDebris = !isSpark && v < 0.88 && n2 < 0.38 * (1 - v * 0.72);
        const deepSpeck = !isSpark && v >= 0.9 && n3 < 0.09;
        const hotTongue = !isSpark && v > 0.18 && v < 0.78 && edgeFlicker > 0.74;
        const grain = 0.88 + n2 * 0.22;

        const c = isSpark
          ? sparkCol
          : darkDebris
            ? dk
            : deepSpeck
              ? [76, 5, 4]
              : hotTongue
                ? emberCol
                : red;

        // Slight vertical depth shading toward bottom/edge of field
        const depth = along > 0.65 ? 1 - (along - 0.65) * 0.38 : 1;

        d[i] = Math.min(255, c[0] * grain * depth);
        d[i + 1] = Math.min(255, c[1] * grain * depth);
        d[i + 2] = Math.min(255, c[2] * grain * depth);
        d[i + 3] = on ? 255 : 0;
      }
    }
    f!.putImageData(img, 0, 0);
  }

  function drawWord(now: number, t: number) {
    if (!wc || !cells.length) return;
    wc.setTransform(dpr, 0, 0, dpr, 0, 0);
    wc.clearRect(0, 0, W, H);
    wc.fillStyle = cfg.ink;

    const lv = still() || !cfg.intro ? 1 : t < 180 ? 0 : t < 360 ? 6 : t < 540 ? 4 : t < 720 ? 2 : 1;
    if (!lv) return;

    if (lv > 1) {
      const seen = new Set<number>();
      for (let i = 0; i < cells.length; i += 2) {
        const bx = Math.floor(cells[i] / lv);
        const by = Math.floor(cells[i + 1] / lv);
        const k = bx * 100 + by;
        if (seen.has(k)) continue;
        seen.add(k);
        wc.fillRect(box.x + bx * lv * cell, box.y + by * lv * cell, lv * cell, lv * cell);
      }
      return;
    }

    const sw = (now - sweepAt) / 900;
    const sy = sw < 1 ? sw * H : -1e4;
    const R = Math.max(70, W * 0.09);
    const b = Math.floor(now / 70);
    const gap = cell >= 3.5 ? 0.55 : 0;

    for (let i = 0; i < cells.length; i += 2) {
      let x = box.x + cells[i] * cell;
      let y = box.y + cells[i + 1] * cell;
      if (sy > -1e3 && y < sy && y > sy - 58 && hash(i, b) < 0.55) continue;
      if (heat > 0.002 && !still()) {
        const q = Math.hypot(x - px, y - py);
        if (q < R) {
          const k = heat * (1 - q / R);
          if (hash(i, b) < 0.14 * k) continue;
          x += Math.round((hash(i, b + 9) * 2 - 1) * 2.1 * k) * cell;
          y += Math.round((hash(i, b + 5) * 2 - 1) * 1.4 * k) * cell;
        }
      }
      wc.globalAlpha = 0.92 + hash(i, 3) * 0.08;
      wc.fillRect(x, y, cell - gap, cell - gap);
    }

    wc.globalAlpha = 1;

    // Subtle TM superscript top-right of the pixel wordmark
    if (cfg.showWordmarks) {
      const rightEdge = box.x + cols * cell;
      wc.font = `600 ${Math.max(10, Math.round(cell * 2.1))}px "IBM Plex Mono", ui-monospace, monospace`;
      wc.fillStyle = cfg.ink;
      wc.textAlign = 'left';
      wc.textBaseline = 'top';
      wc.fillText('TM', rightEdge + cell * 0.6, box.y + cell * 0.35);
    }
  }

  function drawMarks(now: number) {
    if (!mc) return;
    mc.setTransform(dpr, 0, 0, dpr, 0, 0);
    mc.clearRect(0, 0, W, H);

    const sw = (now - sweepAt) / 900;
    if (sw < 1) {
      mc.fillStyle = '#ff4336';
      mc.globalAlpha = (1 - sw * 0.5) * 0.7;
      mc.fillRect(0, sw * H - 1, W, 3);
      mc.fillStyle = cfg.ink;
      mc.globalAlpha = 1 - sw * 0.4;
      mc.fillRect(0, sw * H, W, 1.5);
      mc.globalAlpha = 1;
    }

    if (!cfg.showReticle) return;

    const live = inside;
    const rx = live ? px : cfg.rest ? cfg.rest[0] * W : null;
    const ry = live ? py : cfg.rest ? cfg.rest[1] * H : null;
    if (rx === null || ry === null) return;

    const r = Math.max(22, Math.min(39, W * 0.027));

    // Horizontal scanline laser beam across the hero
    if (cfg.showBeam) {
      const at = Math.min(0.98, Math.max(0.02, rx / W));
      // Soft crimson glow behind the crisp beam
      const glow = mc.createLinearGradient(0, 0, W, 0);
      glow.addColorStop(0, 'rgba(255,42,31,0)');
      glow.addColorStop(Math.max(0.01, at - 0.35), 'rgba(255,42,31,0.35)');
      glow.addColorStop(at, 'rgba(255,70,55,0.85)');
      glow.addColorStop(Math.min(0.99, at + 0.14), 'rgba(255,42,31,0.28)');
      glow.addColorStop(1, 'rgba(255,42,31,0)');
      mc.strokeStyle = glow;
      mc.lineWidth = 6;
      mc.beginPath();
      mc.moveTo(0, ry);
      mc.lineTo(W, ry);
      mc.stroke();

      // Core crisp white-cream line
      const beam = mc.createLinearGradient(0, 0, W, 0);
      beam.addColorStop(0, 'rgba(246,239,228,0)');
      beam.addColorStop(Math.max(0.01, at - 0.55), 'rgba(246,239,228,0.4)');
      beam.addColorStop(at, 'rgba(255,250,240,0.98)');
      beam.addColorStop(Math.min(0.99, at + 0.16), 'rgba(246,239,228,0.45)');
      beam.addColorStop(1, 'rgba(246,239,228,0)');
      mc.strokeStyle = beam;
      mc.lineWidth = 1.4;
      mc.beginPath();
      mc.moveTo(0, ry);
      mc.lineTo(W, ry);
      mc.stroke();
    }

    // Crosshair vertical stem
    mc.strokeStyle = cfg.ink;
    mc.lineWidth = 1.3;
    mc.beginPath();
    mc.moveTo(rx, ry - r * 1.28);
    mc.lineTo(rx, ry + r * 1.28);
    mc.stroke();

    // Small red center dot
    mc.fillStyle = '#ff2a1f';
    mc.beginPath();
    mc.arc(rx, ry, 3, 0, Math.PI * 2);
    mc.fill();

    // Dashed circular reticle ring
    mc.strokeStyle = cfg.ink;
    mc.lineWidth = 2;
    mc.setLineDash([2.2, 3.6]);
    mc.beginPath();
    mc.arc(rx, ry, r, 0, Math.PI * 2);
    mc.stroke();
    mc.setLineDash([]);

    // Coordinate label matching left ruler on rest or live grid sector
    const lab = live
      ? String.fromCharCode(65 + Math.min(15, Math.max(0, Math.floor((rx / W) * 16)))) +
        (1 + Math.min(8, Math.max(0, Math.floor((ry / H) * 9))))
      : cfg.restLabel || 'B4';

    const flip = rx > W - 110;
    const bx = flip ? rx - r - 44 : rx + r * 0.68;
    const by = Math.max(6, ry - r - 24);
    mc.fillStyle = 'rgba(6,6,6,0.92)';
    mc.fillRect(bx, by, 38, 22);
    mc.strokeStyle = cfg.ink;
    mc.lineWidth = 1.3;
    mc.strokeRect(bx, by, 38, 22);
    mc.fillStyle = cfg.ink;
    mc.font = '600 12px "IBM Plex Mono", ui-monospace, monospace';
    mc.textAlign = 'center';
    mc.textBaseline = 'middle';
    mc.fillText(lab, bx + 19, by + 11.5);
  }

  let inView = false;
  let lastFlameTick = 0;

  function frame() {
    raf = 0;
    if (!alive || !inView || document.hidden) return;
    const now = performance.now();
    const quality=getQuality();
    const changed=quality!==lastQuality;
    if(changed||layoutDirty){lastQuality=quality;layout();layoutDirty=false;lastFlameTick=0;}
    const interval=quality==='full'?30:quality==='balanced'?66:100;
    if(!changed && lastFrame && now-lastFrame<interval){if(!still() || pointerDirty)wake();return;}
    lastFrame=now;
    if(pointerDirty && now-lastPointerEmit>=80){pointerDirty=false;lastPointerEmit=now;emitPointer(inside);}
    const t = now - t0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    const target = inside ? 1 : 0;
    heat = still() ? target : heat + (target - heat) * Math.min(1, dt * 9);
    if (Math.abs(target - heat) < 0.01) heat = target;

    const needsFast =
      (cfg.intro && !still() && t < 1300) ||
      (!still() && heat !== target) ||
      (!still() && now - sweepAt < 950) ||
      (inside && !still());

    // Step 8-bit flame at a cozy ~10fps when idle to stay crisp and lightweight
    if (needsFast || now - lastFlameTick >= 105 || lastFlameTick === 0) {
      drawField(now, t);
      lastFlameTick = now;
    }
    drawWord(now, t);
    drawMarks(now);

    if ((!still() || pointerDirty) && inView) wake();
  }

  function wake() {
    if (!raf && alive && inView && !document.hidden) {
      raf = requestAnimationFrame(frame);
    }
  }

  const unwatch = watchVisibility(host, visible => {
    inView=visible;
    if(visible){lastFrame=0;lastFlameTick=0;wake();}
    else {cancelAnimationFrame(raf);raf=0;}
  });

  function emitPointer(isInside: boolean) {
    if (!cfg.onPointer) return;
    const rx = isInside ? px : cfg.rest ? cfg.rest[0] * W : 0;
    const ry = isInside ? py : cfg.rest ? cfg.rest[1] * H : 0;
    const normX = Math.max(0, Math.min(1, rx / W));
    const normY = Math.max(0, Math.min(1, ry / H));
    const gridLabel =
      String.fromCharCode(65 + Math.min(15, Math.floor(normX * 16))) +
      (1 + Math.min(8, Math.floor(normY * 9)));
    cfg.onPointer({ x: Math.round(rx), y: Math.round(ry), normX, normY, gridLabel, inside: isInside });
  }

  const move = (e: PointerEvent) => {
    if(still() || !W || !H) return;
    const b = host.getBoundingClientRect();
    px = ((e.clientX - b.left) * W) / Math.max(1, b.width);
    py = ((e.clientY - b.top) * H) / Math.max(1, b.height);
    inside = true;
    pointerDirty=true;
    wake();
  };

  const leave = () => {
    if(!inside)return;
    inside = false;
    pointerDirty=true;
    wake();
  };

  const rescan = () => {
    if (!still()) {
      sweepAt = performance.now();
      wake();
    }
  };

  const down = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && !target.closest('a,button,input,textarea,select,[role="dialog"]')) {
      move(e);
      rescan();
    }
  };

  const relayout = () => {
    layoutDirty=true;
    lastFlameTick=0;lastFrame=0;
    wake();
  };

  if (cfg.interactive) {
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointercancel', leave);
    host.addEventListener('pointerdown', down);
  }

  const ro = new ResizeObserver(relayout);
  ro.observe(host);
  const syncQuality=()=>{lastFrame=0;lastFlameTick=0;wake();};
  const unsubscribe=subscribeQuality(syncQuality);
  mq.addEventListener('change', syncQuality);
  if (document.fonts) {
    document.fonts.ready.then(wake);
  }

  wake();

  return {
    rescan,
    setProgress(p: number) {
      progress = p;
      wake();
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      unwatch();
      unsubscribe();
      mq.removeEventListener('change', syncQuality);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointercancel', leave);
      host.removeEventListener('pointerdown', down);
    },
  };
}
