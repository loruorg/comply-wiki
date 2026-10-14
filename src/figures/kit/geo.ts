/**
 * Drawing kit for the figures: parallel projection, solids, shading, SVG.
 *
 * World units are millimetres of the real object: x to the right, y away from
 * the viewer, z up. A camera is any parallel projection, written as two screen
 * rows (mx, my) plus the unit vector that points at the viewer (v). Axonometric
 * cameras (dimetric, trimetric) and oblique cameras (cabinet, cavalier) share
 * the same shape, so everything below works with either.
 *
 * Isomorphic on purpose: the build renders every static part with this file,
 * and the page script imports the same functions to redraw the parts that move.
 */

export type V2 = [number, number];
export type V3 = [number, number, number];

/* ---- Vectors ------------------------------------------------------------ */

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp3 = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
export const DEG = Math.PI / 180;

/** Rotates p about an axis through `o` with direction `a` (unit) by `t` radians. */
export function rotate(p: V3, o: V3, a: V3, t: number): V3 {
  const q = sub(p, o);
  const c = Math.cos(t);
  const s = Math.sin(t);
  const d = dot(a, q);
  const x = cross(a, q);
  return [
    o[0] + q[0] * c + x[0] * s + a[0] * d * (1 - c),
    o[1] + q[1] * c + x[1] * s + a[1] * d * (1 - c),
    o[2] + q[2] * c + x[2] * s + a[2] * d * (1 - c),
  ];
}

/* ---- Camera --------------------------------------------------------------- */

export interface Camera {
  /** Screen x row: sx = s * mx . p + ox */
  mx: V3;
  /** Screen y row, pointing down the page. */
  my: V3;
  /** Unit vector toward the viewer. Faces with n . v > 0 are seen. */
  v: V3;
  /** Light direction, unit, toward the light. Fixed in camera space. */
  l: V3;
  s: number;
  ox: number;
  oy: number;
}

function withLight(mx: V3, my: V3, v: V3): Camera {
  // Light from the upper left, a little toward the viewer, the way a figure in
  // a printed manual is always lit. Written in camera terms so every figure,
  // whatever its camera, shades its faces the same way.
  const right = unit(mx);
  const up = unit(mul(my, -1));
  const l = unit(add(add(mul(right, -0.52), mul(up, 0.72)), mul(v, 0.46)));
  return { mx, my, v, l, s: 1, ox: 0, oy: 0 };
}

/**
 * Orthographic camera. `az` turns the object about z (0 looks straight along
 * +y), `el` raises the eye. Isometric is az 45, el 35.26; these figures never
 * use it, so the axes always read with different foreshortening.
 */
export function axo(azDeg: number, elDeg: number): Camera {
  const a = azDeg * DEG;
  const e = elDeg * DEG;
  const R: V3 = [Math.cos(a), Math.sin(a), 0];
  const U: V3 = [-Math.sin(e) * Math.sin(a), Math.sin(e) * Math.cos(a), Math.cos(e)];
  const V = cross(R, U);
  return withLight(R, mul(U, -1), V);
}

/**
 * Oblique camera: the front (x, z) plane is drawn true, and depth (y) recedes
 * at `angleDeg` above the horizontal, scaled by `k`. Cabinet is k = 0.5.
 */
export function oblique(angleDeg: number, k: number): Camera {
  const a = angleDeg * DEG;
  const mx: V3 = [1, k * Math.cos(a), 0];
  const my: V3 = [0, -k * Math.sin(a), -1];
  const v = unit(cross(mx, mul(my, -1)));
  return withLight(mx, my, v);
}

export function project(c: Camera, p: V3): V2 {
  return [c.ox + c.s * dot(c.mx, p), c.oy + c.s * dot(c.my, p)];
}

export function depth(c: Camera, p: V3): number {
  return dot(c.v, p);
}

/** Screen offset of a world displacement, for translating a moving group. */
export function shift(c: Camera, d: V3): V2 {
  return [c.s * dot(c.mx, d), c.s * dot(c.my, d)];
}

/** Scales and centres the camera so `pts` fill a w by h box less `pad`. */
export function fit(c: Camera, pts: V3[], w: number, h: number, pad: number | [number, number, number, number]): Camera {
  const [pt, pr, pb, pl] = typeof pad === 'number' ? [pad, pad, pad, pad] : pad;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const p of pts) {
    const x = dot(c.mx, p);
    const y = dot(c.my, p);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const s = Math.min((w - pl - pr) / (x1 - x0), (h - pt - pb) / (y1 - y0));
  const ox = pl + (w - pl - pr - s * (x1 - x0)) / 2 - s * x0;
  const oy = pt + (h - pt - pb - s * (y1 - y0)) / 2 - s * y0;
  return { ...c, s, ox, oy };
}

/** SVG matrix that draws 2D content (x right, y down) into a plane at o. */
export function planeMatrix(c: Camera, o: V3, u: V3, v: V3): string {
  const p = project(c, o);
  const a = [c.s * dot(c.mx, u), c.s * dot(c.my, u)];
  const b = [c.s * dot(c.mx, v), c.s * dot(c.my, v)];
  return `matrix(${f4(a[0])} ${f4(a[1])} ${f4(b[0])} ${f4(b[1])} ${f2(p[0])} ${f2(p[1])})`;
}

/* ---- Numbers ---------------------------------------------------------------- */

export const f1 = (n: number): string => {
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
};
export const f2 = (n: number): string => {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};
const f4 = (n: number): string => String(Math.round(n * 10000) / 10000);

/* ---- Frames and plans ---------------------------------------------------- */

/**
 * A local frame: plan coordinates (p, q) map to o + p*u + q*w, and solids are
 * extruded along a. Handedness is checked when a solid is built, so a frame can
 * be written in whichever order reads naturally.
 */
export interface Frame {
  o: V3;
  u: V3;
  w: V3;
  a: V3;
}

export const Z: Frame = { o: [0, 0, 0], u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] };

/** Frame whose extrusion axis is `axis`, with plan axes chosen perpendicular. */
export function frameAlong(o: V3, axis: V3, hint: V3 = [0, 0, 1]): Frame {
  const a = unit(axis);
  let h = hint;
  if (Math.abs(dot(a, h)) > 0.95) h = [1, 0, 0];
  if (Math.abs(dot(a, h)) > 0.95) h = [0, 1, 0];
  const u = unit(cross(h, a));
  const w = cross(a, u);
  return { o, u, w, a };
}

export const at = (f: Frame, p: number, q: number, h = 0): V3 => [
  f.o[0] + f.u[0] * p + f.w[0] * q + f.a[0] * h,
  f.o[1] + f.u[1] * p + f.w[1] * q + f.a[1] * h,
  f.o[2] + f.u[2] * p + f.w[2] * q + f.a[2] * h,
];

export const moved = (f: Frame, d: V3): Frame => ({ ...f, o: add(f.o, d) });

/** Rounded rectangle plan, counter-clockwise, with `n` points per corner. */
export function roundRect(x: number, y: number, w: number, d: number, r: number, n = 6): V2[] {
  const rr = Math.max(0, Math.min(r, w / 2, d / 2));
  const pts: V2[] = [];
  const corners: [number, number, number][] = [
    [x + w - rr, y + rr, -90],
    [x + w - rr, y + d - rr, 0],
    [x + rr, y + d - rr, 90],
    [x + rr, y + rr, 180],
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= n; i++) {
      const t = (start + (90 * i) / n) * DEG;
      pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]);
    }
  }
  return dedupe2(pts);
}

export function circlePlan(cx: number, cy: number, r: number, n: number, start = 0): V2[] {
  const pts: V2[] = [];
  for (let i = 0; i < n; i++) {
    const t = start + (i / n) * Math.PI * 2;
    pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
  }
  return pts;
}

function dedupe2(pts: V2[]): V2[] {
  const out: V2[] = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6) out.push(p);
  }
  const first = out[0];
  const last = out[out.length - 1];
  if (out.length > 1 && first && last && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-6) out.pop();
  return out;
}

function area2(pl: V2[]): number {
  let a = 0;
  for (let i = 0; i < pl.length; i++) {
    const p = pl[i]!;
    const q = pl[(i + 1) % pl.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

/** Offsets a convex CCW polygon inward by d (negative grows it). */
export function inset(pl: V2[], d: number): V2[] {
  const n = pl.length;
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pl[(i - 1 + n) % n]!;
    const p1 = pl[i]!;
    const p2 = pl[(i + 1) % n]!;
    const e1 = norm2([p1[0] - p0[0], p1[1] - p0[1]]);
    const e2 = norm2([p2[0] - p1[0], p2[1] - p1[1]]);
    const n1: V2 = [-e1[1], e1[0]];
    const n2: V2 = [-e2[1], e2[0]];
    const b = norm2([n1[0] + n2[0], n1[1] + n2[1]]);
    const cos = b[0] * n1[0] + b[1] * n1[1];
    const k = d / Math.max(cos, 0.2);
    out.push([p1[0] + b[0] * k, p1[1] + b[1] * k]);
  }
  return out;
}

function norm2(a: V2): V2 {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
}

/* ---- Solids ---------------------------------------------------------------- */

export interface Face {
  pts: V3[];
  n: V3;
  /** Faces in the same smooth group meet without a crease line. */
  g?: number;
  /** Paint override: 'lit' takes the accent ramp, 'ink' a solid dark, 'void' an opening. */
  paint?: Paint;
}

export type Paint = 'auto' | 'lit' | 'ink' | 'void' | 'paper' | 'tint';

export interface Solid {
  faces: Face[];
  /** Convex solids draw a silhouette and creases; others stroke every face in depth order. */
  convex: boolean;
}

let groupSeed = 1;
const nextGroup = () => groupSeed++;

function faceNormal(pts: V3[]): V3 {
  // Newell's method: robust for any planar polygon.
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    x += (p[1] - q[1]) * (p[2] + q[2]);
    y += (p[2] - q[2]) * (p[0] + q[0]);
    z += (p[0] - q[0]) * (p[1] + q[1]);
  }
  return unit([x, y, z]);
}

export function face(pts: V3[], g?: number, paint?: Paint): Face {
  return { pts, n: faceNormal(pts), g, paint };
}

/** Ensures a plan is counter-clockwise as seen from the frame's +a side. */
function oriented(f: Frame, plan: V2[]): V2[] {
  const hand = dot(cross(f.u, f.w), f.a) >= 0 ? 1 : -1;
  const ccw = area2(plan) >= 0 ? 1 : -1;
  return hand * ccw > 0 ? plan : [...plan].reverse();
}

/**
 * Extrudes a plan along the frame axis from h0 to h1, with an optional chamfer
 * on the top edge (`bevel`) so the slab catches light along its rim the way a
 * machined or moulded part does. `smoothSides` drops the creases between side
 * faces, for round plans.
 */
export function prism(
  f: Frame,
  planIn: V2[],
  h0: number,
  h1: number,
  opts: { bevel?: number; bottomBevel?: number; smoothSides?: boolean; paint?: Paint; topPaint?: Paint } = {},
): Solid {
  const plan = oriented(f, planIn);
  const b = Math.min(opts.bevel ?? 0, (h1 - h0) * 0.45);
  const bb = Math.min(opts.bottomBevel ?? 0, (h1 - h0) * 0.45);
  const g = opts.smoothSides ? nextGroup() : undefined;
  const bevelGroup = opts.smoothSides ? nextGroup() : undefined;
  const rings: { plan: V2[]; h: number }[] = [];
  if (bb > 0) rings.push({ plan: inset(plan, bb), h: h0 }, { plan, h: h0 + bb });
  else rings.push({ plan, h: h0 });
  if (b > 0) rings.push({ plan, h: h1 - b }, { plan: inset(plan, b), h: h1 });
  else rings.push({ plan, h: h1 });

  const faces: Face[] = [];
  const P = (pl: V2[], h: number) => pl.map(([p, q]) => at(f, p, q, h));
  const first = rings[0]!;
  const last = rings[rings.length - 1]!;
  faces.push(face(P(first.plan, first.h).reverse(), undefined, opts.paint));
  for (let r = 0; r < rings.length - 1; r++) {
    const A = P(rings[r]!.plan, rings[r]!.h);
    const B = P(rings[r + 1]!.plan, rings[r + 1]!.h);
    const isBevel = (b > 0 && r === rings.length - 2) || (bb > 0 && r === 0);
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length;
      const quad = [A[i]!, A[j]!, B[j]!, B[i]!];
      if (degenerate(quad)) continue;
      faces.push(face(quad, isBevel ? bevelGroup : g, opts.paint));
    }
  }
  faces.push(face(P(last.plan, last.h), undefined, opts.topPaint ?? opts.paint));
  return { faces, convex: isConvex(plan) };
}

function degenerate(q: V3[]): boolean {
  const a = sub(q[1]!, q[0]!);
  const b = sub(q[3]!, q[0]!);
  return len(cross(a, b)) < 1e-6 && len(cross(sub(q[2]!, q[1]!), sub(q[3]!, q[2]!))) < 1e-6;
}

function isConvex(pl: V2[]): boolean {
  let sign = 0;
  for (let i = 0; i < pl.length; i++) {
    const a = pl[i]!;
    const b = pl[(i + 1) % pl.length]!;
    const c = pl[(i + 2) % pl.length]!;
    const z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(z) < 1e-9) continue;
    const s = Math.sign(z);
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}

/** Axis-aligned box in world coordinates. */
export function box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, opts: Parameters<typeof prism>[4] = {}): Solid {
  const f: Frame = { o: [0, 0, 0], u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] };
  return prism(f, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, opts);
}

/** A slab on the floor plane with a rounded plan and a chamfered top edge. */
export function slab(x: number, y: number, w: number, d: number, r: number, z0: number, h: number, bevel = 0, paint?: Paint): Solid {
  return prism(Z, roundRect(x, y, w, d, r, r > 0 ? 6 : 0), z0, z0 + h, { bevel, paint });
}

/** Points per full turn so a round outline stays smooth at the drawn scale. */
let pxPerUnit = 1;
export function setDetail(scale: number): void {
  pxPerUnit = scale;
}
export function segsFor(r: number, min = 20, max = 144): number {
  const n = Math.ceil((2 * Math.PI * r * pxPerUnit) / 3.2);
  return Math.max(min, Math.min(max, n + (n % 2)));
}

/** Cylinder from o along axis, radius r, length h. */
export function cylinder(o: V3, axis: V3, r: number, h: number, opts: { segs?: number; bevel?: number; paint?: Paint; topPaint?: Paint; hint?: V3 } = {}): Solid {
  const f = frameAlong(o, axis, opts.hint);
  const n = opts.segs ?? segsFor(r);
  return prism(f, circlePlan(0, 0, r, n), 0, h, { smoothSides: true, bevel: opts.bevel, paint: opts.paint, topPaint: opts.topPaint });
}

/**
 * A turned part: profile is a list of [s, r] along the axis. Equal s with a
 * change of r makes a shoulder (a flat ring face); `smooth` marks rows that
 * curve, so no crease is drawn across them.
 */
export function lathe(o: V3, axis: V3, profileIn: [number, number, (0 | 1)?][], opts: { segs?: number; paint?: Paint; hint?: V3; closed?: boolean; caps?: boolean; a0?: number } = {}): Solid {
  const profile = opts.closed ? [...profileIn, profileIn[0]!] : profileIn;
  const f = frameAlong(o, axis, opts.hint);
  const rmax = Math.max(...profile.map((p) => p[1]));
  const n = opts.segs ?? segsFor(rmax);
  const ring = (s: number, r: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = (opts.a0 ?? 0) + (i / n) * Math.PI * 2;
      return at(f, r * Math.cos(t), r * Math.sin(t), s);
    });
  const faces: Face[] = [];
  const first = profile[0]!;
  const last = profile[profile.length - 1]!;
  const caps = !opts.closed && opts.caps !== false;
  if (caps && first[1] > 1e-6) faces.push(face(ring(first[0], first[1]).reverse(), undefined, opts.paint));
  let g = nextGroup();
  for (let k = 0; k < profile.length - 1; k++) {
    const [s0, r0] = profile[k]!;
    const [s1, r1, sm] = profile[k + 1]!;
    if (Math.abs(s1 - s0) < 1e-9 && Math.abs(r1 - r0) < 1e-9) continue;
    if (!sm) g = nextGroup();
    const A = ring(s0, r0);
    const B = ring(s1, r1);
    const flat = Math.abs(s1 - s0) < 1e-9;
    const fg = flat ? nextGroup() : g;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      let quad: V3[];
      if (r0 < 1e-6) quad = [A[i]!, B[j]!, B[i]!];
      else if (r1 < 1e-6) quad = [A[i]!, A[j]!, B[i]!];
      else quad = [A[i]!, A[j]!, B[j]!, B[i]!];
      faces.push(face(quad, fg, opts.paint));
    }
  }
  if (caps && last[1] > 1e-6) faces.push(face(ring(last[0], last[1]), undefined, opts.paint));
  return { faces, convex: caps && profileConvex(profile) };
}

function profileConvex(profile: [number, number, (0 | 1)?][]): boolean {
  for (let k = 1; k < profile.length - 1; k++) {
    if (profile[k]![1] + 1e-9 < Math.min(profile[k - 1]![1], profile[k + 1]![1])) return false;
  }
  // Shoulders make a turned part non-convex unless it only narrows toward one end.
  let rising = true;
  let falling = true;
  for (let k = 1; k < profile.length; k++) {
    if (profile[k]![1] > profile[k - 1]![1] + 1e-9) falling = false;
    if (profile[k]![1] < profile[k - 1]![1] - 1e-9) rising = false;
  }
  const steps = profile.some((p, k) => k > 0 && Math.abs(p[0] - profile[k - 1]![0]) < 1e-9);
  return !steps || rising || falling;
}

/* ---- Painting --------------------------------------------------------------- */

export interface Ink {
  /** Line colour for outlines. */
  line: string;
  /** Faint line for creases and engraved detail. */
  faint: string;
  /** Neutral ramp, dark to light. */
  ramp: [string, string, string];
  /** Accent ramp for the one part the reader should watch. */
  lit: [string, string, string];
  litLine: string;
  /** Dark opening, slot, or recess. */
  void: string;
  paper: string;
  tint: [string, string, string];
}

export const INK: Ink = {
  line: '#1d2129',
  faint: '#9aa0a9',
  ramp: ['#b9bfc8', '#e3e6eb', '#ffffff'],
  lit: ['#6f8fd0', '#c9d6f0', '#f2f5fc'],
  litLine: '#234993',
  void: '#3a3f48',
  paper: '#ffffff',
  tint: ['#c7ccd4', '#e9ebef', '#fbfbfc'],
};

/** Accent ramps for the four section hues, the only colour a figure carries. */
export const SECTION_LIT: Record<string, { lit: Ink['lit']; litLine: string }> = {
  attest: { lit: ['#7d97cc', '#cdd8ee', '#f3f6fc'], litLine: '#234993' },
  privacy: { lit: ['#5f9a7c', '#c4ded0', '#f1f8f4'], litLine: '#005f32' },
  sector: { lit: ['#c58a66', '#ecd3c3', '#fbf3ee'], litLine: '#8c3100' },
  framework: { lit: ['#a585b8', '#e0d3e8', '#f8f3fa'], litLine: '#663083' },
};

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a: string, b: string, t: number): string {
  const A = hex(a);
  const B = hex(b);
  const m = A.map((x, i) => Math.round(x + (B[i]! - x) * t));
  return `#${m.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

function rampAt(r: [string, string, string], t: number): string {
  return t < 0.5 ? mixHex(r[0], r[1], t / 0.5) : mixHex(r[1], r[2], (t - 0.5) / 0.5);
}

/** Brightness of a face under the camera's light, quantised so faces band rather than blur. */
export function toneOf(c: Camera, n: V3, levels = 14): number {
  const b = dot(n, c.l);
  const t = Math.max(0, Math.min(1, 0.5 + 0.5 * b));
  // A gentle curve keeps tops and lit sides near white, which is how a
  // printed figure on card stock reads.
  const k = Math.pow(t, 0.8);
  return Math.round(k * levels) / levels;
}

export function fillOf(c: Camera, fc: Face, ink: Ink, lit: boolean): string {
  const paint = fc.paint ?? 'auto';
  if (paint === 'void') return ink.void;
  if (paint === 'ink') return ink.line;
  if (paint === 'paper') return ink.paper;
  const t = toneOf(c, fc.n);
  if (paint === 'lit' || lit) return rampAt(ink.lit, t);
  if (paint === 'tint') return rampAt(ink.tint, t);
  return rampAt(ink.ramp, t);
}

/* ---- SVG ---------------------------------------------------------------------- */

/** A tenth of a unit, written short: 12.3, .5, -4, 0. */
function tenth(n: number): string {
  if (n === 0) return '0';
  const neg = n < 0;
  const a = Math.abs(n);
  const whole = Math.floor(a / 10);
  const frac = a % 10;
  const body = frac ? `${whole || ''}.${frac}` : String(whole);
  return neg ? `-${body}` : body;
}

/**
 * Path data in tenths of a unit, the first point absolute and the rest
 * relative, which is about a third shorter than absolute coordinates and
 * draws the same shape: every delta is taken between rounded points, so
 * nothing drifts.
 */
function compact(pts: V2[], close: boolean): string {
  let d = '';
  let px = 0;
  let py = 0;
  let n = 0;
  let last = '';
  const put = (v: string) => {
    d += !last || v.startsWith('-') || /[a-zA-Z]$/.test(d) ? v : ` ${v}`;
    last = v;
  };
  for (let i = 0; i < pts.length; i++) {
    const X = Math.round(pts[i]![0] * 10);
    const Y = Math.round(pts[i]![1] * 10);
    if (i === 0) {
      d += 'M';
      last = '';
      put(tenth(X));
      put(tenth(Y));
    } else {
      const dx = X - px;
      const dy = Y - py;
      if (dx === 0 && dy === 0) continue;
      if (n === 0) {
        d += 'l';
        last = '';
      }
      put(tenth(dx));
      put(tenth(dy));
      n++;
    }
    px = X;
    py = Y;
  }
  return close ? `${d}z` : d;
}

export function pathOf(c: Camera, pts: V3[], close = true): string {
  return compact(pts.map((p) => project(c, p)), close);
}

export function pathOf2(pts: V2[], close = true): string {
  return compact(pts, close);
}

const key3 = (p: V3) => `${Math.round(p[0] * 1e3)},${Math.round(p[1] * 1e3)},${Math.round(p[2] * 1e3)}`;

export interface DrawOpts {
  ink?: Ink;
  lit?: boolean;
  /** Outline weight in px. */
  w?: number;
  /** Suppress the outline (an inlay drawn on a face). */
  noOutline?: boolean;
  /** Extra attributes on the wrapping group. */
  attrs?: string;
  /** Extra SVG drawn on top of the faces, under the outline. */
  inner?: string;
  /** Non-convex only: 'stroked' edges every face in depth order (gears, brackets). */
  mode?: 'lines' | 'stroked';
}

/**
 * Renders one solid. Convex solids get an underpaint, banded faces, faint
 * creases where two seen faces meet at an angle, and a single outline along
 * the silhouette. Non-convex solids paint each seen face in depth order with
 * its own edge, which is what lets an extruded gear or a bracket read right.
 */
export function draw(c: Camera, s: Solid, o: DrawOpts = {}): string {
  const ink = o.ink ?? INK;
  const w = o.w ?? 0.8;
  const seen: number[] = [];
  s.faces.forEach((fc, i) => {
    if (dot(fc.n, c.v) > 1e-5) seen.push(i);
  });
  if (seen.length === 0) return '';
  const lineColor = o.lit ? ink.litLine : ink.line;

  if (!s.convex) {
    const order = seen
      .map((i) => ({ i, d: centroidDepth(c, s.faces[i]!) }))
      .sort((a, b) => a.d - b.d);
    let out = '';
    const stroked = o.mode === 'stroked';
    for (const { i } of order) {
      const fc = s.faces[i]!;
      const fill = fillOf(c, fc, ink, !!o.lit);
      const edge = stroked && fc.g === undefined;
      out += `<path class="k-j" d="${pathOf(c, fc.pts)}" fill="${fill}" stroke="${edge ? lineColor : fill}" stroke-width="${edge ? f2(w * 0.75) : 0.4}"/>`;
    }
    if (!stroked) {
      const edges = edgeMap(s);
      out += creases(c, s, seen, edges, ink, !!o.lit);
      if (o.inner) out += o.inner;
      if (!o.noOutline) out += silhouette(c, s, seen, lineColor, w, edges);
      return wrap(out, o.attrs);
    }
    return wrap(out + (o.inner ?? ''), o.attrs);
  }

  // Underpaint: the union of seen faces in one path, so anti-aliased seams
  // between bands show a matching tone rather than the paper behind.
  let under = '';
  for (const i of seen) under += pathOf(c, s.faces[i]!.pts);
  const fills = new Map<string, string>();
  for (const i of seen) {
    const fc = s.faces[i]!;
    const fill = fillOf(c, fc, ink, !!o.lit);
    fills.set(fill, (fills.get(fill) ?? '') + pathOf(c, fc.pts));
  }
  const mid = rampAt(o.lit ? ink.lit : ink.ramp, 0.62);
  let out = `<path d="${under}" fill="${mid}"/>`;
  for (const [fill, d] of fills) out += `<path class="k-t" d="${d}" fill="${fill}" stroke="${fill}"/>`;

  const edges = edgeMap(s);
  out += creases(c, s, seen, edges, ink, !!o.lit);
  if (o.inner) out += o.inner;
  if (!o.noOutline) out += silhouette(c, s, seen, lineColor, w, edges);
  return wrap(out, o.attrs);
}

/** Edges between two seen faces that are not in one smooth group. */
function creases(c: Camera, s: Solid, seen: number[], edges: Map<string, EdgeRec>, ink: Ink, lit: boolean): string {
  const seenSet = new Set(seen);
  const segs: [V2, V2][] = [];
  for (const e of edges.values()) {
    if (e.f.length !== 2) continue;
    const [a, b] = e.f as [number, number];
    if (!seenSet.has(a) || !seenSet.has(b)) continue;
    const fa = s.faces[a]!;
    const fb = s.faces[b]!;
    if (fa.g !== undefined && fa.g === fb.g) continue;
    // Facets of a rounded corner meet at a shallow angle and must read as
    // one surface; a real crease turns by more than about 25 degrees.
    if (dot(fa.n, fb.n) > 0.9) continue;
    segs.push([project(c, e.p), project(c, e.q)]);
  }
  const d = chain(segs);
  return d ? `<path class="k-c" d="${d}" stroke="${lit ? ink.litLine : ink.faint}" stroke-opacity="${lit ? 0.6 : 0.9}"/>` : '';
}

function wrap(inner: string, attrs?: string): string {
  return attrs ? `<g ${attrs}>${inner}</g>` : inner;
}

function centroidDepth(c: Camera, fc: Face): number {
  let d = 0;
  for (const p of fc.pts) d += dot(c.v, p);
  return d / fc.pts.length;
}

interface EdgeRec {
  p: V3;
  q: V3;
  f: number[];
}

function edgeMap(s: Solid): Map<string, EdgeRec> {
  const m = new Map<string, EdgeRec>();
  s.faces.forEach((fc, fi) => {
    for (let i = 0; i < fc.pts.length; i++) {
      const p = fc.pts[i]!;
      const q = fc.pts[(i + 1) % fc.pts.length]!;
      const kp = key3(p);
      const kq = key3(q);
      if (kp === kq) continue;
      const k = kp < kq ? `${kp}|${kq}` : `${kq}|${kp}`;
      const e = m.get(k);
      if (e) e.f.push(fi);
      else m.set(k, { p, q, f: [fi] });
    }
  });
  return m;
}

function silhouette(c: Camera, s: Solid, seen: number[], color: string, w: number, edges = edgeMap(s)): string {
  const seenSet = new Set(seen);
  const segs: [V2, V2][] = [];
  for (const e of edges.values()) {
    const n = e.f.filter((i) => seenSet.has(i)).length;
    if (n === 1) segs.push([project(c, e.p), project(c, e.q)]);
  }
  const d = chain(segs);
  return d ? `<path class="k-o" d="${d}" stroke="${color}" stroke-width="${w}"/>` : '';
}

/** Joins loose segments into polylines so the outline strokes without nicks. */
function chain(segs: [V2, V2][]): string {
  const k = (p: V2) => `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`;
  const adj = new Map<string, number[]>();
  segs.forEach((sg, i) => {
    for (const p of sg) {
      const kk = k(p);
      const l = adj.get(kk);
      if (l) l.push(i);
      else adj.set(kk, [i]);
    }
  });
  const used = new Array(segs.length).fill(false);
  let d = '';
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const line: V2[] = [segs[i]![0], segs[i]![1]];
    // Extend forward.
    for (;;) {
      const end = line[line.length - 1]!;
      const next = (adj.get(k(end)) ?? []).find((j) => !used[j]);
      if (next === undefined) break;
      used[next] = true;
      const sg = segs[next]!;
      line.push(k(sg[0]) === k(end) ? sg[1] : sg[0]);
    }
    for (;;) {
      const start = line[0]!;
      const next = (adj.get(k(start)) ?? []).find((j) => !used[j]);
      if (next === undefined) break;
      used[next] = true;
      const sg = segs[next]!;
      line.unshift(k(sg[0]) === k(start) ? sg[1] : sg[0]);
    }
    const closed = line.length > 2 && k(line[0]!) === k(line[line.length - 1]!);
    d += pathOf2(closed ? line.slice(0, -1) : line, closed);
  }
  return d;
}

/* ---- Line work --------------------------------------------------------------- */

export interface LineOpts {
  color?: string;
  w?: number;
  opacity?: number;
  cap?: 'round' | 'butt' | 'square';
  attrs?: string;
}

/** Round caps are the default; a butt or square cap opts out of the round class. */
const lineClass = (o: LineOpts) => ((o.cap ?? 'round') === 'round' ? 'k-l k-r' : 'k-l');

export function line(c: Camera, pts: V3[], o: LineOpts = {}): string {
  return `<path class="${lineClass(o)}" d="${pathOf(c, pts, false)}" stroke="${o.color ?? INK.line}" stroke-width="${o.w ?? 0.6}"${o.opacity !== undefined ? ` stroke-opacity="${o.opacity}"` : ''}${o.cap === 'square' ? ' stroke-linecap="square"' : ''}${o.attrs ? ` ${o.attrs}` : ''}/>`;
}

export function lines(c: Camera, segs: V3[][], o: LineOpts = {}): string {
  if (segs.length === 0) return '';
  const d = segs.map((s) => pathOf(c, s, false)).join('');
  return `<path class="${lineClass(o)}" d="${d}" stroke="${o.color ?? INK.line}" stroke-width="${o.w ?? 0.6}"${o.opacity !== undefined ? ` stroke-opacity="${o.opacity}"` : ''}${o.cap === 'square' ? ' stroke-linecap="square"' : ''}${o.attrs ? ` ${o.attrs}` : ''}/>`;
}

/** A ring in a frame's plan plane at height h. */
export function ringPts(f: Frame, r: number, h = 0, n = segsFor(r), a0 = 0, a1 = Math.PI * 2): V3[] {
  const pts: V3[] = [];
  const full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-9;
  const count = full ? n : Math.max(2, Math.ceil((n * (a1 - a0)) / (Math.PI * 2)));
  for (let i = 0; i <= count; i++) {
    const t = a0 + ((a1 - a0) * i) / count;
    pts.push(at(f, r * Math.cos(t), r * Math.sin(t), h));
  }
  return pts;
}

/** Filled planar polygon (an inlay, a slot, a printed mark) with an optional edge. */
export function flat(c: Camera, pts: V3[], fill: string, o: { stroke?: string; w?: number; opacity?: number; attrs?: string } = {}): string {
  return `<path${o.stroke ? ' class="k-j"' : ''} d="${pathOf(c, pts)}" fill="${fill}"${o.opacity !== undefined ? ` fill-opacity="${o.opacity}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.w ?? 0.6}"` : ''}${o.attrs ? ` ${o.attrs}` : ''}/>`;
}

/**
 * A screw or rivet head seen on a face: a small disc with a rim and, for
 * screws, a slot. Drawn flat in the face plane, which at this size is what the
 * eye reads.
 */
export function screw(c: Camera, f: Frame, p: number, q: number, h: number, r = 1.4, slot = true, angle = 0.6): string {
  return wrapScrew(c, f, p, q, h, r, slot, angle);
}

function wrapScrew(c: Camera, f: Frame, p: number, q: number, h: number, r: number, slot: boolean, angle: number): string {
  const ff = { ...f, o: at(f, p, q, 0) };
  let out = flat(c, ringPts(ff, r, h, 20), INK.ramp[1], { stroke: INK.line, w: 0.5 });
  out += flat(c, ringPts(ff, r * 0.66, h, 16), INK.paper);
  if (slot) {
    const a: V3 = at(ff, Math.cos(angle) * r * 0.8, Math.sin(angle) * r * 0.8, h);
    const b: V3 = at(ff, -Math.cos(angle) * r * 0.8, -Math.sin(angle) * r * 0.8, h);
    out += line(c, [a, b], { w: 0.55 });
  } else {
    out += flat(c, ringPts(ff, r * 0.28, h, 10), INK.line);
  }
  return out;
}

/**
 * Knurl lines on a cylinder side: one line along the axis every few degrees,
 * fading toward the limbs so the texture turns away with the surface instead
 * of stopping on it.
 */
export function knurl(c: Camera, o: V3, axis: V3, r: number, h0: number, h1: number, count: number, opts: { hint?: V3; color?: string; phase?: number } = {}): string {
  const f = frameAlong(o, axis, opts.hint);
  const buckets: V3[][][] = [[], [], []];
  for (let i = 0; i < count; i++) {
    const t = (opts.phase ?? 0) + (i / count) * Math.PI * 2;
    const n: V3 = add(mul(f.u, Math.cos(t)), mul(f.w, Math.sin(t)));
    const facing = dot(n, c.v);
    if (facing < 0.08) continue;
    const bucket = facing > 0.55 ? 2 : facing > 0.28 ? 1 : 0;
    const rr = r + 0.02;
    buckets[bucket]!.push([at(f, rr * Math.cos(t), rr * Math.sin(t), h0), at(f, rr * Math.cos(t), rr * Math.sin(t), h1)]);
  }
  const op = [0.25, 0.5, 0.8];
  return buckets.map((b, i) => lines(c, b, { color: opts.color ?? INK.line, w: 0.45, opacity: op[i], cap: 'butt' })).join('');
}

/** Radial ticks in a frame's plane, from r0 to r1 (major) or r0 to rm (minor). */
export function radialTicks(f: Frame, h: number, count: number, r0: number, rMinor: number, rMajor: number, every: number, a0 = 0, a1 = Math.PI * 2, include = true): { minor: V3[][]; major: V3[][] } {
  const minor: V3[][] = [];
  const major: V3[][] = [];
  const full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-9;
  const n = full ? count : count + (include ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const t = a0 + ((a1 - a0) * i) / count;
    const isMajor = i % every === 0;
    const r1 = isMajor ? rMajor : rMinor;
    const seg = [at(f, r0 * Math.cos(t), r0 * Math.sin(t), h), at(f, r1 * Math.cos(t), r1 * Math.sin(t), h)];
    (isMajor ? major : minor).push(seg);
  }
  return { minor, major };
}

/** Soft shadow under an object, a blurred projected footprint. */
export function halo(c: Camera, pts: V3[], id: string, opacity = 0.22): string {
  return `<path d="${pathOf(c, pts)}" fill="#1d2129" fill-opacity="${opacity}" filter="url(#${id})"/>`;
}

export function haloFilter(id: string, std = 5): string {
  return `<filter id="${id}" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="${std}"/></filter>`;
}

/** Text drawn in a plane of the object: a typed card, an engraved plate, a dial numeral. */
export function planeText(
  c: Camera,
  o: V3,
  u: V3,
  v: V3,
  text: string,
  opts: { size: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; family?: 'mono' | 'sans' | 'cond'; color?: string; tracking?: number; attrs?: string } ,
): string {
  const fam = opts.family === 'mono' ? 'fig-mono' : opts.family === 'cond' ? 'fig-cond' : 'fig-sans';
  return `<text class="${fam}" transform="${planeMatrix(c, o, u, v)}" font-size="${opts.size}" text-anchor="${opts.anchor ?? 'start'}"${opts.weight ? ` font-weight="${opts.weight}"` : ''} fill="${opts.color ?? INK.line}"${opts.tracking ? ` letter-spacing="${opts.tracking}"` : ''}${opts.attrs ? ` ${opts.attrs}` : ''}>${esc(text)}</text>`;
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Corners of a solid, for fitting the camera. */
export function pointsOf(...solids: Solid[]): V3[] {
  const out: V3[] = [];
  for (const s of solids) for (const fc of s.faces) out.push(...fc.pts);
  return out;
}

/** Convex hull of screen points (monotone chain), counter-clockwise. */
export function hull2(pts: V2[]): V2[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const crossZ = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: V2[] = [];
  for (const q of p) {
    while (lower.length >= 2 && crossZ(lower[lower.length - 2]!, lower[lower.length - 1]!, q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: V2[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]!;
    while (upper.length >= 2 && crossZ(upper[upper.length - 2]!, upper[upper.length - 1]!, q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/* ---- Scene ------------------------------------------------------------------- */

/**
 * Painter's list. Each item carries an explicit order key: figures are built
 * back to front by construction, and a key is only a tie-break inside a level.
 */
export class Scene {
  items: { k: number; svg: string }[] = [];
  add(k: number, svg: string): this {
    this.items.push({ k, svg });
    return this;
  }
  svg(): string {
    return this.items
      .map((it, i) => ({ ...it, i }))
      .sort((a, b) => a.k - b.k || a.i - b.i)
      .map((it) => it.svg)
      .join('');
  }
}
