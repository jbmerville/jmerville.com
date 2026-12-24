import { useEffect, useRef, useState } from 'react';

// A tiny ASCII raymarcher: signed distance fields for a few solids, morphed into each other,
// shaded with a character ramp. Drag to spin, click to skip to the next shape.

const COLS = 60;
const ROWS = 30;
const RAMP = ' .,:;-=+*#%@';
const HOLD = 3.2; // seconds a shape stays put
const MORPH = 1.3; // seconds to morph into the next one

type Sdf = (x: number, y: number, z: number) => number;

const SQRT2_4 = Math.SQRT2 / 4;

// iq's exact 2D heart, tip at the origin, about 1.1 tall.
const heart2d = (px: number, py: number) => {
  px = Math.abs(px);
  if (py + px > 1) return Math.hypot(px - 0.25, py - 0.75) - SQRT2_4;
  const a = px * px + (py - 1) * (py - 1);
  const m = 0.5 * Math.max(px + py, 0);
  const b = (px - m) * (px - m) + (py - m) * (py - m);
  return Math.sqrt(Math.min(a, b)) * Math.sign(px - py);
};

// Distance to segment a-b in 2D.
const seg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay)));
  return Math.hypot(pax - bax * h, pay - bay * h);
};

// Turn a 2D distance into a rounded slab of half-thickness h.
const extrude = (d2: number, z: number, h: number, r: number) => {
  const wx = d2;
  const wy = Math.abs(z) - h;
  return Math.min(Math.max(wx, wy), 0) + Math.hypot(Math.max(wx, 0), Math.max(wy, 0)) - r;
};

const roundBox = (x: number, y: number, z: number, bx: number, by: number, bz: number, r: number) => {
  const qx = Math.abs(x) - bx + r;
  const qy = Math.abs(y) - by + r;
  const qz = Math.abs(z) - bz + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};

// One half of an open album: a cover-and-pages slab hinged on the spine (x = 0), with two raised photos.
const albumHalf = (x: number, y: number, z: number) => {
  const page = roundBox(x - 0.36, y, z, 0.36, 0.72, 0.06, 0.03);
  const photo1 = roundBox(x - 0.36, y - 0.34, z + 0.07, 0.23, 0.23, 0.022, 0.01);
  const photo2 = roundBox(x - 0.36, y + 0.32, z + 0.07, 0.23, 0.19, 0.022, 0.01);
  return Math.min(page, photo1, photo2);
};

const OPEN = 0.42; // how far the album is open from flat, in radians
const co = Math.cos(OPEN);
const so = Math.sin(OPEN);

const SHAPES: { name: string; sdf: Sdf }[] = [
  {
    name: 'heart',
    sdf: (x, y, z) => {
      // Inflate the exact 2D heart into a pillow: thicker in the middle, thin at the edges.
      const s = 1.15;
      const d2 = heart2d(x / s, y / s + 0.55) * s;
      const depth = 0.62 * Math.sqrt(Math.max(-d2, 0));
      return Math.max(d2, Math.abs(z) - depth) * 0.7;
    },
  },
  {
    name: 'album',
    sdf: (x, y, z) => {
      // Mirror around the spine, then hinge each half back toward the viewer.
      const ax = Math.abs(x);
      const rx = ax * co - z * so;
      const rz = ax * so + z * co;
      return albumHalf(rx, y, rz);
    },
  },
  {
    name: 'prompt',
    sdf: (x, y, z) => {
      const d2 =
        Math.min(
          seg(x, y, -0.82, 0.52, -0.2, 0.02),
          seg(x, y, -0.2, 0.02, -0.82, -0.48),
          seg(x, y, 0.12, -0.52, 0.84, -0.52),
        ) - 0.17;
      return extrude(d2, z, 0.2, 0.07);
    },
  },
];

const smooth = (t: number) => t * t * (3 - 2 * t);

interface View {
  yaw: number;
  pitch: number;
  /** Position in the shape cycle, in seconds. */
  clock: number;
}

const render = (view: View, cellRatio: number) => {
  const cycle = HOLD + MORPH;
  const total = cycle * SHAPES.length;
  const c = ((view.clock % total) + total) % total;
  const index = Math.floor(c / cycle);
  const local = c - index * cycle;
  const t = local < HOLD ? 0 : smooth((local - HOLD) / MORPH);
  const A = SHAPES[index].sdf;
  const B = SHAPES[(index + 1) % SHAPES.length].sdf;

  const cy = Math.cos(view.yaw);
  const sy = Math.sin(view.yaw);
  const cp = Math.cos(view.pitch);
  const sp = Math.sin(view.pitch);

  // World -> object space (inverse of yaw then pitch).
  const scene = (x: number, y: number, z: number) => {
    const y1 = y * cp + z * sp;
    const z1 = -y * sp + z * cp;
    const x2 = x * cy - z1 * sy;
    const z2 = x * sy + z1 * cy;
    if (t === 0) return A(x2, y1, z2);
    return A(x2, y1, z2) * (1 - t) + B(x2, y1, z2) * t;
  };

  // Light from the upper left, slightly in front.
  const lx = -0.62;
  const ly = 0.55;
  const lz = -0.56;
  const aspect = (COLS * cellRatio) / ROWS;
  const rows: string[] = [];

  for (let j = 0; j < ROWS; j++) {
    let html = '';
    let run = '';
    let runClass = '';
    const flush = () => {
      if (!run) return;
      html += runClass ? `<span class="${runClass}">${run}</span>` : run;
      run = '';
    };
    const v = 1 - ((j + 0.5) / ROWS) * 2;
    for (let i = 0; i < COLS; i++) {
      const u = (((i + 0.5) / COLS) * 2 - 1) * aspect;
      // Perspective ray from z = -2.5.
      const dl = Math.hypot(u, v, 2.1);
      const dx = u / dl;
      const dy = v / dl;
      const dz = 2.1 / dl;
      let tt = 1.1;
      let hit = false;
      let px = 0;
      let py = 0;
      let pz = 0;
      for (let k = 0; k < 72 && tt < 4.2; k++) {
        px = dx * tt;
        py = dy * tt;
        pz = -2.5 + dz * tt;
        const d = scene(px, py, pz);
        if (d < 0.004) {
          hit = true;
          break;
        }
        tt += d * 0.9;
      }
      let ch = ' ';
      let cls = '';
      if (hit) {
        // Tetrahedral normal.
        const e = 0.004;
        const a = scene(px + e, py - e, pz - e);
        const b = scene(px - e, py - e, pz + e);
        const cc = scene(px - e, py + e, pz - e);
        const d = scene(px + e, py + e, pz + e);
        let nx = a - b - cc + d;
        let ny = -a - b + cc + d;
        let nz = -a + b - cc + d;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl;
        ny /= nl;
        nz /= nl;
        const diff = Math.max(nx * lx + ny * ly + nz * lz, 0);
        // Blinn-Phong highlight; view vector is -ray.
        let hx = lx - dx;
        let hy = ly - dy;
        let hz = lz - dz;
        const hl = Math.hypot(hx, hy, hz);
        hx /= hl;
        hy /= hl;
        hz /= hl;
        const spec = Math.pow(Math.max(nx * hx + ny * hy + nz * hz, 0), 24);
        const rim = Math.pow(1 - Math.max(-(nx * dx + ny * dy + nz * dz), 0), 3) * 0.25;
        const lum = Math.min(1, 0.08 + diff * 0.8 + spec * 0.55 + rim);
        ch = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(lum * (RAMP.length - 1))))];
        cls = lum > 0.78 ? 'hi' : lum > 0.42 ? '' : 'lo';
      }
      if (cls !== runClass) {
        flush();
        runClass = cls;
      }
      run += ch;
    }
    flush();
    rows.push(html);
  }
  return { html: rows.join('\n'), name: SHAPES[index].name, next: SHAPES[(index + 1) % SHAPES.length].name, t };
};

const Shape3D = () => {
  const preRef = useRef<HTMLPreElement>(null);
  const [label, setLabel] = useState(SHAPES[0].name);

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const view: View = { yaw: 0.5, pitch: -0.25, clock: 0 };
    const vel = { yaw: 0, pitch: 0 };
    let cellRatio = 0.55;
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
      const out = render(view, cellRatio);
      pre.innerHTML = out.html;
      const text = out.t > 0 ? `${out.name} → ${out.next}` : out.name;
      if (text !== shown) {
        shown = text;
        setLabel(text);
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
      if (!dragging) {
        // Inertia decays back into a slow auto-spin.
        vel.yaw += (0.55 - vel.yaw) * Math.min(1, dt * 1.5);
        vel.pitch *= Math.pow(0.05, dt);
        view.yaw += vel.yaw * dt;
        view.pitch += vel.pitch * dt;
        view.pitch += (-0.25 + Math.sin(now / 2600) * 0.18 - view.pitch) * Math.min(1, dt * 0.8);
        view.clock += dt;
      }
      if (now - lastDraw > 15) {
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
      view.yaw += dx * 0.012;
      view.pitch = Math.max(-1.3, Math.min(1.3, view.pitch + dy * 0.012));
      vel.yaw = dx * 0.7;
      vel.pitch = dy * 0.7;
      if (reduced) draw();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (moved < 4) {
        // Click: jump to the start of the next morph.
        const cycle = HOLD + MORPH;
        view.clock = (Math.floor(view.clock / cycle) + 1) * cycle - MORPH;
        if (reduced) {
          view.clock += MORPH;
          draw();
        }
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
      <pre ref={preRef} className="ascii ascii-3d" aria-hidden="true" title="drag to spin, click for the next shape" />
      <figcaption className="sr-only">
        A spinning 3D ASCII sculpture that morphs between a heart, a photo album and a terminal prompt.
      </figcaption>
      <p className="ascii-caption" aria-hidden="true">
        {label}.obj <span className="muted">· drag to spin</span>
      </p>
    </figure>
  );
};

export default Shape3D;
