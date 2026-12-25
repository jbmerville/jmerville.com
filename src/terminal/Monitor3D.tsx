import { useEffect, useRef, useState } from 'react';

// An old school computer in 3D ASCII: a raymarched beige CRT and keyboard whose screen warms up,
// draws "hello" with a green beam, then powers off and starts again. Drag to turn it, click to restart.

const COLS = 76;
const ROWS = 40;
const RAMP = '.,:;-=+*#%@';

const BEIGE = ['#efe5cc', '#b8aa8c', '#6f6653'];
const KEYS = ['#d9cdb0', '#9c9076', '#5c5545'];
const GLASS = { glare: '#b9bdc2', dark: '#3a4046' };
const GLOW = { fresh: '#f4ffe6', lit: '#a8ff60', faint: '#24331c' };
const SW = 0.76; // screen half width
const SH = 0.52; // screen half height
const SY = 0.3; // screen centre height

// Light direction (towards the light): upper left, in front.
const LX = -0.45;
const LY = 0.6;
const LZ = -0.66;

type Vec2 = { x: number; y: number };
type Sample = { x: number; y: number; t: number };
type Cell = { ch: string; co: string; glow?: boolean };

const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth01 = (t: number) => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};
const smin = (a: number, b: number, k: number) => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return mix(b, a, h) - k * h * (1 - h);
};
const rbox = (x: number, y: number, z: number, bx: number, by: number, bz: number, r: number) => {
  const qx = Math.abs(x) - bx + r;
  const qy = Math.abs(y) - by + r;
  const qz = Math.abs(z) - bz + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};
const ramp3 = (lum: number, [hi, mid, lo]: string[]) => (lum > 0.6 ? hi : lum > 0.33 ? mid : lo);
const rampChar = (lum: number) => RAMP[Math.min(RAMP.length - 1, Math.floor(lum * RAMP.length))];

// "hello" as beam strokes in letter units (y up, x-height 4, ascender 8).
const arc = (cx: number, cy: number, r: number, a0: number, a1: number): Vec2[] => {
  const n = Math.ceil(Math.abs(a1 - a0) * r * 4);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  });
};
const line = (ax: number, ay: number, bx: number, by: number): Vec2[] => {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 4);
  return Array.from({ length: n + 1 }, (_, i) => ({ x: ax + ((bx - ax) * i) / n, y: ay + ((by - ay) * i) / n }));
};
const STROKES: Vec2[][] = [
  line(0, 8, 0, 0),
  [...arc(2, 2, 2, Math.PI, 0), ...line(4, 2, 4, 0)],
  [...line(6, 2, 10, 2), ...arc(8, 2, 2, 0, Math.PI * 1.78)],
  line(12.2, 8, 12.2, 0),
  line(14.6, 8, 14.6, 0),
  arc(19, 2, 2, Math.PI * 0.5, Math.PI * 2.5),
];

// Timeline, in seconds of one loop.
const BEAM_SPEED = 15; // letter units per second
const DRAW_START = 1.3;
const SAMPLES: Sample[] = (() => {
  const out: Sample[] = [];
  let t = DRAW_START;
  for (const s of STROKES) {
    t += 0.12;
    s.forEach((p, i) => {
      if (i > 0) t += Math.hypot(p.x - s[i - 1].x, p.y - s[i - 1].y) / BEAM_SPEED;
      out.push({ x: p.x, y: p.y, t });
    });
  }
  return out;
})();
const DRAWN = SAMPLES[SAMPLES.length - 1].t;
const OFF = DRAWN + 3.4;
const DARK = OFF + 0.9;
const LOOP = DARK + 0.7;

// Screen texture: for each texel, the time the beam lights it (Infinity if never).
const TW = 96;
const TH = 48;
const toLetter = (su: number, sv: number) => ({ x: ((su + 1) / 2) * 27 - 3, y: ((sv + 1) / 2) * 18.5 - 5.25 });
const TEX = (() => {
  const tex = new Float32Array(TW * TH).fill(Infinity);
  for (let j = 0; j < TH; j++) {
    for (let i = 0; i < TW; i++) {
      const l = toLetter(((i + 0.5) / TW) * 2 - 1, ((j + 0.5) / TH) * 2 - 1);
      let best = Infinity;
      for (const s of SAMPLES) if (s.t < best && Math.hypot(l.x - s.x, l.y - s.y) < 0.85) best = s.t;
      tex[j * TW + i] = best;
    }
  }
  return tex;
})();

type ScreenState = { w: number; h: number; line: boolean; dot?: number } | null;

// How much of the screen is lit (as fractions of its half size), for the warm-up and shut-down.
const screenState = (t: number): ScreenState => {
  if (t < 0.9) return { w: Math.max(0.03, smooth01(t / 0.45)), h: Math.max(0.03, smooth01((t - 0.45) / 0.45)), line: t < 0.5 };
  if (t < OFF) return { w: 1, h: 1, line: false };
  if (t < DARK) {
    const k = t - OFF;
    if (k > 0.6) return { w: 0.03, h: 0.03, line: true, dot: 1 - smooth01((k - 0.6) / 0.3) };
    return { w: Math.max(0.03, 1 - smooth01((k - 0.3) / 0.3)), h: Math.max(0.03, 1 - smooth01(k / 0.3)), line: k > 0.28 };
  }
  return null;
};

type Parts = { body: number; glass: number; led: number; kb: number; px: number; py: number; pz: number };

const makeScene = (yaw: number, pitch: number) => {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const parts = (x: number, y: number, z: number): Parts => {
    const ax = x * cy + z * sy;
    const az = -x * sy + z * cy;
    const px = ax;
    const py = y * cp - az * sp;
    const pz = y * sp + az * cp;
    let body = rbox(px, py - 0.2, pz - 0.05, 1.0, 0.8, 0.38, 0.1);
    body = smin(body, rbox(px, py - 0.24, pz - 0.72, 0.72, 0.56, 0.42, 0.22), 0.18); // the tube at the back
    body = Math.max(body, -rbox(px, py - SY, pz + 0.33, 0.82, 0.58, 0.12, 0.08)); // screen recess
    body = Math.max(body, -rbox(px + 0.45, py + 0.47, pz + 0.33, 0.22, 0.022, 0.05, 0.01)); // disk slot
    body = Math.min(body, rbox(px, py + 0.67, pz - 0.15, 0.48, 0.06, 0.36, 0.04)); // stand
    const nx = px / SW;
    const ny = (py - SY) / SH;
    const glass = rbox(px, py - SY, pz + 0.22, SW, SH, 0.02, 0.05) - 0.05 * Math.max(0, 1 - nx * nx - ny * ny);
    const led = Math.hypot(px - 0.78, py + 0.47, pz + 0.33) - 0.035;
    // Keyboard on the desk in front, tilted up toward the back.
    const ky = py + 0.68;
    const kz = pz + 1.0;
    const kb = rbox(px, ky * 0.985 - kz * 0.17, kz * 0.985 + ky * 0.17, 0.98, 0.045, 0.27, 0.03);
    return { body, glass, led, kb, px, py, pz };
  };
  const scene = (x: number, y: number, z: number) => {
    const p = parts(x, y, z);
    return Math.min(p.body, p.glass, p.led, p.kb);
  };
  return { parts, scene };
};

const shadeCell = (p: Parts, lum0: number, t: number, st: ScreenState): Cell => {
  const lum = clamp(0.22 + 0.85 * lum0, 0, 1);
  const m = Math.min(p.body, p.glass, p.led, p.kb);
  if (m === p.led) return st ? { ch: '@', co: GLOW.lit, glow: true } : { ch: '.', co: BEIGE[2] };
  if (m === p.kb) {
    // Key caps: darker gaps on a grid across the top.
    const gx = Math.abs((((p.px * 7.5) % 1) + 1) % 1 - 0.5) > 0.42;
    const gz = Math.abs(((((p.pz + 1) * 9) % 1) + 1) % 1 - 0.5) > 0.4;
    if (gx || gz) return { ch: ':', co: KEYS[2] };
    return { ch: rampChar(lum), co: ramp3(lum, KEYS) };
  }
  if (m === p.body) return { ch: rampChar(lum), co: ramp3(lum, BEIGE) };
  // The glass.
  const su = p.px / SW;
  const sv = (p.py - SY) / SH;
  if (st && Math.abs(su) <= st.w && Math.abs(sv) <= st.h) {
    if (st.line) {
      if ((st.dot ?? 1) <= 0.05) return { ch: '.', co: GLOW.faint };
      return { ch: st.dot !== undefined ? '@' : '=', co: GLOW.fresh, glow: true };
    }
    const i = clamp(Math.floor(((su + 1) / 2) * TW), 0, TW - 1);
    const j = clamp(Math.floor(((sv + 1) / 2) * TH), 0, TH - 1);
    const lit = TEX[j * TW + i];
    if (lit <= t) return t - lit < 0.12 ? { ch: '@', co: GLOW.fresh, glow: true } : { ch: '#', co: GLOW.lit, glow: true };
    // Blinking cursor after the word.
    const l = toLetter(su, sv);
    if (t > DRAWN && Math.floor(t / 0.5) % 2 === 0 && l.x > 22.2 && l.x < 23.8 && l.y > 0 && l.y < 2.4) {
      return { ch: '#', co: GLOW.lit, glow: true };
    }
    return { ch: j % 2 ? '.' : ' ', co: GLOW.faint };
  }
  return lum0 > 0.75 ? { ch: '%', co: GLASS.glare } : { ch: lum0 > 0.4 ? ':' : '.', co: GLASS.dark };
};

// Raymarch one frame into HTML: rows of coloured spans.
const render = (t: number, yaw: number, pitch: number, cellRatio: number) => {
  const { parts, scene } = makeScene(yaw, pitch);
  const st = screenState(t);
  const oz = -5.4;
  const oy = -0.05;
  const fov = 0.56;
  const e = 0.003;
  const rows: string[] = [];
  for (let r = 0; r < ROWS; r++) {
    let html = '';
    let run = '';
    let runKey = '';
    const flush = () => {
      if (!run) return;
      if (!runKey) html += run;
      else {
        const [co, glow] = runKey.split('|');
        html += `<span${glow ? ' class="hi"' : ''} style="color:${co}">${run}</span>`;
      }
      run = '';
    };
    for (let c = 0; c < COLS; c++) {
      let dx = ((c + 0.5 - COLS / 2) * cellRatio * fov) / ROWS;
      let dy = ((ROWS / 2 - r - 0.5) * fov) / ROWS;
      const inv = 1 / Math.hypot(dx, dy, 1);
      dx *= inv;
      dy *= inv;
      const dz = inv;
      let tt = 3;
      let hit = false;
      for (let k = 0; k < 56 && tt < 9; k++) {
        const d = scene(dx * tt, oy + dy * tt, oz + dz * tt);
        if (d < e * tt) {
          hit = true;
          break;
        }
        tt += d * 0.9;
      }
      let cell: Cell = { ch: ' ', co: '' };
      if (hit) {
        const x = dx * tt;
        const y = oy + dy * tt;
        const z = oz + dz * tt;
        // Tetrahedral normal.
        const a = scene(x + e, y - e, z - e);
        const b = scene(x - e, y - e, z + e);
        const cc = scene(x - e, y + e, z - e);
        const d = scene(x + e, y + e, z + e);
        let nx = a - b - cc + d;
        let ny = -a - b + cc + d;
        let nz = -a + b - cc + d;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl;
        ny /= nl;
        nz /= nl;
        const diff = Math.max(0, nx * LX + ny * LY + nz * LZ);
        // Blinn-Phong highlight; view vector is -ray.
        let hx = LX - dx;
        let hy = LY - dy;
        let hz = LZ - dz;
        const hl = Math.hypot(hx, hy, hz);
        hx /= hl;
        hy /= hl;
        hz /= hl;
        const spec = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 24);
        const rim = Math.pow(1 - Math.max(0, -(nx * dx + ny * dy + nz * dz)), 3);
        const lum = clamp(0.1 + 0.68 * diff + 0.4 * spec + 0.18 * rim, 0, 1);
        cell = shadeCell(parts(x, y, z), lum, t, st);
      }
      // Spaces join whatever run they sit in, so runs stay long.
      const key = cell.ch === ' ' ? runKey : `${cell.co}|${cell.glow ? '1' : ''}`;
      if (key !== runKey) {
        flush();
        runKey = key;
      }
      run += cell.ch;
    }
    flush();
    rows.push(html);
  }
  const phase = t < DRAW_START ? 'warming up' : t < DRAWN ? 'drawing' : t < OFF ? 'hello' : t < DARK ? 'powering off' : 'off';
  return { html: rows.join('\n'), phase };
};

const Monitor3D = () => {
  const preRef = useRef<HTMLPreElement>(null);
  const [label, setLabel] = useState('warming up');

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const view = { t: reduced ? DRAWN + 0.6 : 0, clock: 0, yaw: 0, pitch: 0 };
    let cellRatio = 0.54;
    let raf = 0;
    let last = performance.now();
    let lastDraw = 0;
    let visible = true;
    let dragging = false;
    let moved = 0;
    let px = 0;
    let py = 0;
    let shown = '';

    const draw = () => {
      const sway = reduced ? 0.3 : 0.5 * Math.sin(view.clock * 0.45);
      const out = render(view.t, view.yaw + sway, 0.25 + view.pitch, cellRatio);
      pre.innerHTML = out.html;
      if (out.phase !== shown) {
        shown = out.phase;
        setLabel(out.phase);
      }
    };

    const measure = () => {
      const r = pre.getBoundingClientRect();
      if (r.width && r.height) cellRatio = r.width / COLS / (r.height / ROWS);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!visible) return;
      view.t += dt;
      view.clock += dt;
      if (view.t >= LOOP) view.t = 0;
      if (!dragging) {
        // Ease back to the gentle sway after a drag.
        view.yaw *= Math.pow(0.5, dt);
        view.pitch *= Math.pow(0.5, dt);
      }
      if (now - lastDraw > 30) {
        lastDraw = now;
        draw();
      }
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      px = e.clientX;
      py = e.clientY;
      pre.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      view.yaw = clamp(view.yaw + dx * 0.01, -2.6, 2.6);
      view.pitch = clamp(view.pitch + dy * 0.006, -0.5, 0.6);
      if (reduced) draw();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (moved < 4) {
        // Click: start the loop over.
        view.t = reduced ? DRAWN + 0.6 : 0;
        draw();
      }
    };

    measure();
    draw();
    pre.addEventListener('pointerdown', onDown);
    pre.addEventListener('pointermove', onMove);
    pre.addEventListener('pointerup', onUp);
    pre.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', measure);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(pre);
    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', measure);
      pre.removeEventListener('pointerdown', onDown);
      pre.removeEventListener('pointermove', onMove);
      pre.removeEventListener('pointerup', onUp);
      pre.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <figure className="ascii-figure">
      <pre ref={preRef} className="ascii ascii-3d" aria-hidden="true" title="drag to turn, click to restart" />
      <figcaption className="sr-only">
        A 3D ASCII drawing of an old beige computer monitor and keyboard whose screen lights up and writes hello.
      </figcaption>
      <p className="ascii-caption" aria-hidden="true">
        {label} <span className="muted">· drag to turn</span>
      </p>
    </figure>
  );
};

export default Monitor3D;
