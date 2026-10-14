/**
 * The household test: a pendulum letter balance. Letters go on the pan, the
 * pan pulls the load arm down, and the pendulum swings its counterweight out
 * until the two torques agree. The pointer is fixed to the same crank, so it
 * reads the load on an arc graduated in households. Past 100,000 a trip flag
 * drops out from behind the scale plate.
 *
 * Mechanism: a bellcrank on a pivot P carries the pointer, a short load arm
 * and the pendulum. The pan stands on a stem that is held upright by a
 * parallel link above the load arm, so the pan stays level as it sinks. With
 * the load arm at A0 above level at rest, the torque balance gives
 * load = k (tan A0 - tan(A0 - theta)), and the arc is graduated by that law,
 * so the divisions open up toward the middle of the scale, as a real
 * pendulum scale's do.
 *
 * Camera: oblique front elevation with depth, so the plate reads true and the
 * crank turns in the picture plane.
 */
import {
  type Camera,
  type Frame,
  type Ink,
  type V2,
  type V3,
  DEG,
  INK,
  SECTION_LIT,
  Scene,
  Z,
  circlePlan,
  cylinder,
  draw,
  f2,
  fit,
  flat,
  frameAlong,
  knurl,
  lathe,
  line,
  lines,
  oblique,
  pathOf,
  planeText,
  prism,
  project,
  ringPts,
  roundRect,
  screw,
  setDetail,
  shift,
} from '../kit/geo';

export const W = 640;
export const H = 440;

/** Households per letter, letters on a full pan, and the threshold in letters. */
export const PER = 10000;
export const MAX = 15;
export const LIMIT = 10;
export const SPAN = PER * MAX;

/* ---- Dimensions (mm) ---------------------------------------------------- */
const PZ = 72; // pivot height
const ARM = 12; // load arm
const A0 = 50 * DEG; // load arm above level at rest
const SWEEP = 90 * DEG; // crank travel, zero to full scale
const ZERO = -45 * DEG; // pointer at zero, from twelve o'clock
const PHI0 = 8 * DEG; // pendulum lean at rest (it carries the tare)
const LINK_DZ = 16; // parallel link above the load arm
const R_IN = 50;
const R_OUT = 78;
const HALF = 51 * DEG; // half angle of the plate
const R_RING = 74;
const STOP_R = 55;
const STOP_A = 48.2 * DEG;
/** Crank limits where the pointer meets the stop pins. */
export const TH_LO = -0.6 * DEG;
export const TH_HI = SWEEP + 0.6 * DEG;

// Depth layers, y toward the viewer is negative.
const Y_PLATE = 0; // back of the scale plate; its face is at -2
const Y_FACE = -2;
const Y_CRANK = 3.3; // back of the crank plate, 2.4 thick
const T_CRANK = 2.4;
const Y_STEM = 5.5; // stem axis, behind the crank
const Y_PTR = -4.2; // back of the pointer
const Y_FLAG = 1.0; // back of the trip flag, between the plate and the stem

const PAN_Z = 175; // underside of the pan at rest
const PAN_T = 3;
const ENV_T = 2;
const ENV_W = 72;
const ENV_D = 38;
const ENV_Y = 5;
const FALL = 18;

const P2: V2 = [0, PZ];
const Q2: V2 = [0, PZ + LINK_DZ];

/* ---- The balance law ----------------------------------------------------- */
const G = Math.tan(A0) - Math.tan(A0 - SWEEP);
/** Households read at crank angle th (radians, clockwise from rest). */
export const valueOf = (th: number): number => (SPAN * (Math.tan(A0) - Math.tan(A0 - th))) / G;
/** Crank angle at which the balance holds a load of v households. */
export const thetaOf = (v: number): number => A0 - Math.atan(Math.tan(A0) - (v / SPAN) * G);
/** Pointer angle from twelve o'clock for a reading. */
const psiOf = (v: number): number => ZERO + thetaOf(v);

/** Rotates a point in the picture plane clockwise by t about o. */
const rot = (p: V2, o: V2, t: number): V2 => {
  const dx = p[0] - o[0];
  const dz = p[1] - o[1];
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [o[0] + dx * c + dz * s, o[1] + dz * c - dx * s];
};

const knuckle = (th: number): V2 => [ARM * Math.cos(A0 - th), PZ + ARM * Math.sin(A0 - th)];
const K0 = knuckle(0);

/** World displacement of the pan and stem at crank angle th. */
export function panMove(th: number): V3 {
  const k = knuckle(th);
  return [k[0] - K0[0], 0, k[1] - K0[1]];
}

/** Plan in the picture plane, extruded toward the viewer from depth y. */
const xz = (y: number): Frame => ({ o: [0, y, 0], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] });
const front = (o: V3) => frameAlong(o, [0, -1, 0], [0, 0, 1]);
const onPlate = (r: number, psi: number, y = Y_FACE - 0.02): V3 => [r * Math.sin(psi), y, PZ + r * Math.cos(psi)];
const polar = (o: V2, r: number, psi: number): V2 => [o[0] + r * Math.sin(psi), o[1] + r * Math.cos(psi)];

/** Deterministic jitter so the stack looks set down by hand, the same on every render. */
function jitter(i: number): [number, number, number] {
  let s = (i + 1) * 2654435761;
  const r = () => {
    s = (s ^ (s >>> 15)) * 2246822519;
    s = (s ^ (s >>> 13)) * 3266489917;
    s ^= s >>> 16;
    return ((s >>> 0) % 10000) / 10000 - 0.5;
  };
  return [r() * 3.2, r() * 2.6, r() * 5.2 * DEG];
}

/* ---- Camera ------------------------------------------------------------------ */

export function camera(): Camera {
  const base = oblique(35, 0.4);
  const drop = panMove(SWEEP)[2];
  const top = PAN_Z + PAN_T + drop + MAX * ENV_T;
  const bob = rot([0, PZ - 46], P2, PHI0 + TH_HI);
  const pts: V3[] = [
    [-92, -32, 5],
    [92, -32, 5],
    [92, 32, 16],
    [-92, 32, 16],
    [-86, -24, 0],
    [86, -24, 0],
    [-46, -20, PAN_Z],
    [46, 30, PAN_Z + PAN_T],
    [-36, 24, top + 6],
    [36, 24, top + 6],
    [bob[0] - 10, -6, bob[1]],
    [62, 0, 94],
  ];
  const c = fit(base, pts, W, H, [20, 40, 22, 40]);
  setDetail(c.s);
  return c;
}

/* ---- Moving parts, shared with the page script --------------------------------- */

const BOB_INK: Ink = { ...INK, ramp: ['#7d838d', '#b3b9c2', '#e6e9ed'] };
const FLAG_INK: Ink = { ...INK, ramp: ['#8f0a14', '#c42530', '#e8636a'], line: '#5c0710' };
const WARN = '#ac0311';

/** Load arm and pendulum sector, one plate, drawn at crank angle th. */
export function crankSvg(c: Camera, th: number): string {
  const f = xz(Y_CRANK);
  // Pendulum sector, built hanging straight down, then leaned by its tare and the load.
  const sector: V2[] = [
    [-3.2, PZ + 1],
    [3.2, PZ + 1],
  ];
  for (let i = 0; i <= 10; i++) {
    const a = 10 * DEG - (20 * DEG * i) / 10;
    sector.push([45 * Math.sin(a), PZ - 45 * Math.cos(a)]);
  }
  const swing = PHI0 + th;
  let out = draw(c, prism(f, sector.map((p) => rot(p, P2, swing)), 0, T_CRANK, { bevel: 0.5 }), { w: 0.75 });
  // Load arm, a tapered bar ending in a rounded eye at the knuckle.
  const arm: V2[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = -90 * DEG + (180 * DEG * i) / 8;
    arm.push([ARM + 3.1 * Math.cos(a), PZ + 3.1 * Math.sin(a)]);
  }
  arm.push([-1, PZ + 3.8], [-1, PZ - 3.8]);
  const lift = -A0 + th;
  out += draw(c, prism(f, arm.map((p) => rot(p, P2, lift)), 0, T_CRANK, { bevel: 0.45 }), { w: 0.75 });
  // Knuckle pin through the arm into the stem eye.
  const k = knuckle(th);
  out += flat(c, ringPts(front([k[0], Y_CRANK - T_CRANK - 0.02, k[1]]), 1.55, 0, 16), INK.ramp[1], { stroke: INK.line, w: 0.5 });
  out += flat(c, ringPts(front([k[0], Y_CRANK - T_CRANK - 0.03, k[1]]), 0.5, 0, 8), INK.line);
  return out;
}

/** Screen shift of the counterweight from its rest place. */
export function bobShift(c: Camera, th: number): V2 {
  const a = rot([0, PZ - 35], P2, PHI0);
  const b = rot([0, PZ - 35], P2, PHI0 + th);
  return shift(c, [b[0] - a[0], 0, b[1] - a[1]]);
}

/** The pointer and its shadow on the plate, at crank angle th. */
export function pointerSvg(c: Camera, th: number, uid: string): string {
  const lit = { ...INK, ...SECTION_LIT.privacy! };
  const t = ZERO + th;
  const needle: V2[] = [
    [-1.75, PZ - 7],
    [-1.4, PZ + 6],
    [-0.36, PZ + 71.6],
    [0, PZ + 73.6],
    [0.36, PZ + 71.6],
    [1.4, PZ + 6],
    [1.75, PZ - 7],
  ].map((p) => rot(p as V2, P2, t));
  const tail = rot([0, PZ - 9], P2, t);
  // Shadow: the needle laid on the plate face, offset away from the light.
  const sh = needle.map(([x, z]) => [x + 0.9, Y_FACE - 0.03, z - 1.25] as V3);
  let out = `<g clip-path="url(#${uid}-face)"><path d="${pathOf(c, sh)}" fill="#1d2129" fill-opacity=".2" filter="url(#${uid}-soft-s)"/></g>`;
  out += draw(c, cylinder([tail[0], Y_PTR, tail[1]], [0, -1, 0], 3.4, 0.6, { segs: 28 }), { lit: true, ink: lit, w: 0.7 });
  out += draw(c, prism(xz(Y_PTR), needle, 0, 0.6), { lit: true, ink: lit, w: 0.75 });
  const s0 = rot([0, PZ + 6], P2, t);
  const s1 = rot([0, PZ + 68], P2, t);
  out += line(c, [[s0[0], Y_PTR - 0.62, s0[1]], [s1[0], Y_PTR - 0.62, s1[1]]], { color: lit.litLine, w: 0.45, opacity: 0.7 });
  return out;
}

/** The parallel link from the column to the stem, at crank angle th. */
export function linkSvg(c: Camera, th: number): string {
  const f = xz(Y_CRANK);
  const bar: V2[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = -90 * DEG + (180 * DEG * i) / 8;
    bar.push([ARM + 2.6 * Math.cos(a), Q2[1] + 2.6 * Math.sin(a)]);
  }
  for (let i = 0; i <= 8; i++) {
    const a = 90 * DEG + (180 * DEG * i) / 8;
    bar.push([3.1 * Math.cos(a), Q2[1] + 3.1 * Math.sin(a)]);
  }
  const t = -A0 + th;
  let out = draw(c, prism(f, bar.map((p) => rot(p, Q2, t)), 0, T_CRANK, { bevel: 0.45 }), { w: 0.7 });
  const end = rot([ARM, Q2[1]], Q2, t);
  for (const [x, z] of [Q2, end]) {
    out += flat(c, ringPts(front([x, Y_CRANK - T_CRANK - 0.02, z]), 1.35, 0, 14), INK.ramp[1], { stroke: INK.line, w: 0.45 });
    out += flat(c, ringPts(front([x, Y_CRANK - T_CRANK - 0.03, z]), 0.42, 0, 8), INK.line);
  }
  return out;
}

const FLAG_H = polar(P2, 73, 48.5 * DEG);
const FLAG_REST = 172 * DEG; // arm direction, standard angle, while latched
const FLAG_SWING = 98 * DEG; // to hanging straight down

/** The trip flag, swung by `drop` (0 latched behind the plate, 1 hanging). */
export function flagSvg(c: Camera, drop: number): string {
  const a = FLAG_REST + FLAG_SWING * drop;
  const d: V2 = [Math.cos(a), Math.sin(a)];
  const e: V2 = [-d[1], d[0]];
  const P = (along: number, across: number): V2 => [FLAG_H[0] + d[0] * along + e[0] * across, FLAG_H[1] + d[1] * along + e[1] * across];
  const f = xz(Y_FLAG);
  const arm: V2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = 90 * DEG + (180 * DEG * i) / 10;
    arm.push(P(2.3 * Math.cos(t), 2.3 * Math.sin(t)));
  }
  arm.push(P(15, -1.3), P(15, 1.3));
  let out = draw(c, prism(f, arm, 0, 0.8, { bevel: 0.2 }), { w: 0.6 });
  const plate = roundRect(14.5, -7, 11, 14, 1.4, 3).map(([u, v]) => P(u, v));
  out += draw(c, prism(f, plate, 0, 0.8, { bevel: 0.25 }), { ink: FLAG_INK, w: 0.7 });
  const pt = P(21.5, 0);
  out += planeText(c, [pt[0], Y_FLAG - 0.82, pt[1]], [e[0], 0, e[1]], [d[0], 0, d[1]], 'CCPA', {
    size: 4.1,
    anchor: 'middle',
    family: 'cond',
    weight: 750,
    color: '#ffffff',
    tracking: 0.2,
  });
  return out;
}

/* ---- Hit regions, screen ------------------------------------------------------- */

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function boxOf(c: Camera, pts: V3[]): Box {
  const s = pts.map((p) => project(c, p));
  return {
    x0: Math.min(...s.map((p) => p[0])),
    y0: Math.min(...s.map((p) => p[1])),
    x1: Math.max(...s.map((p) => p[0])),
    y1: Math.max(...s.map((p) => p[1])),
  };
}

/** Pan and stack at rest (crank at zero, n letters), before the pan's own travel. */
export function panBox(c: Camera, n: number): Box {
  const top = PAN_Z + PAN_T + Math.max(n, 1) * ENV_T;
  return boxOf(c, [
    [-46, -20, PAN_Z],
    [46, -20, PAN_Z],
    [46, 30, top + 4],
    [-46, 30, top + 4],
  ]);
}

export function baseBox(c: Camera): Box {
  return boxOf(c, [
    [-92, -32, 0],
    [92, -32, 0],
    [92, 32, 21],
    [-92, 32, 21],
  ]);
}

/* ---- The whole figure ------------------------------------------------------------- */

export interface ScaleOut {
  svg: string;
  /** Screen shift for 1 mm of fall. */
  fall: V2;
}

export function buildScale(rest: number, uid: string): ScaleOut {
  const c = camera();
  const S = new Scene();
  const th = thetaOf(rest * PER);
  const tint = { paint: 'tint' as const };

  /* ---- Floor shadow -------------------------------------------------------- */
  const foot = roundRect(-97, -34, 196, 72, 14).map(([x, y]) => [x + 2, y + 2, 0] as V3);
  S.add(0, `<path d="${pathOf(c, foot)}" fill="#1d2129" fill-opacity=".16" filter="url(#${uid}-halo)"/>`);

  /* ---- Levelling screws, under the front corners ----------------------------- */
  for (const x of [-80, 80]) {
    const y = -22;
    S.add(1, draw(c, cylinder([x, y, 0], [0, 0, 1], 4.2, 1.4, { bevel: 0.3 }), { w: 0.7 }));
    S.add(1.1, draw(c, cylinder([x, y, 1.4], [0, 0, 1], 1.7, 3.8), { w: 0.6 }));
    S.add(
      1.2,
      draw(c, cylinder([x, y, 1.7], [0, 0, 1], 6.4, 2.8, { bevel: 0.4 }), {
        w: 0.75,
        inner: knurl(c, [x, y, 1.7], [0, 0, 1], 6.4, 0.35, 2.4, 44, { hint: [1, 0, 0] }),
      }),
    );
  }

  /* ---- Base: a weighted plinth with a raised step --------------------------- */
  S.add(2, draw(c, prism(Z, roundRect(-92, -32, 184, 64, 6), 5, 16, { bevel: 2, bottomBevel: 0.8, ...tint }), { w: 0.9 }));
  // Maker's plate on the front of the plinth.
  const mp = prism(xz(-32), roundRect(-15, 7.4, 30, 6.4, 1.2, 3), 0, 0.6, { bevel: 0.2 });
  S.add(2.1, draw(c, mp, { w: 0.55 }));
  for (const x of [-12.4, 12.4]) S.add(2.2, flat(c, ringPts(front([x, -32.62, 10.6]), 0.9, 0, 10), INK.ramp[0], { stroke: INK.line, w: 0.4 }));
  S.add(2.2, lines(c, [[[-8.5, -32.62, 11.8], [8.5, -32.62, 11.8]], [[-6, -32.62, 9.4], [6, -32.62, 9.4]]], { w: 0.4, color: INK.faint }));
  // Lock nuts and screw ends of the levelling screws, on top of the plinth.
  for (const x of [-80, 80]) {
    S.add(2.3, draw(c, prism(Z, circlePlan(x, -22, 3.8, 6, Math.PI / 6), 16, 18.3, { bevel: 0.4 }), { w: 0.7 }));
    S.add(2.4, draw(c, lathe([x, -22, 18.3], [0, 0, 1], [[0, 1.8], [0.5, 1.7, 1], [0.95, 1.2, 1], [1.2, 0]]), { w: 0.6 }));
  }
  S.add(3, draw(c, prism(Z, roundRect(-66, -24, 132, 50, 5), 16, 21, { bevel: 1, ...tint }), { w: 0.85 }));

  // Spirit level, set into the step.
  const lv: V3 = [46, -8, 21];
  S.add(3.1, draw(c, lathe(lv, [0, 0, 1], [[0, 7], [2.1, 7], [2.6, 6.5, 1], [2.9, 5.7, 1], [2.9, 0]]), { w: 0.7 }));
  const lvF: Frame = { o: lv, u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] };
  S.add(3.2, flat(c, ringPts(lvF, 4.9, 2.92, 40), '#e9eef0', { stroke: INK.line, w: 0.45 }));
  S.add(3.2, line(c, ringPts(lvF, 2.1, 2.93, 28), { w: 0.4, color: INK.faint }));
  S.add(3.3, flat(c, ringPts({ ...lvF, o: [lv[0] + 0.5, lv[1] + 0.6, lv[2]] }, 1.35, 2.94, 18), '#ffffff', { stroke: '#6a7079', w: 0.4 }));

  /* ---- Column and its foot ------------------------------------------------- */
  S.add(4, draw(c, prism(Z, roundRect(-11, -2, 22, 19, 2.4, 3), 21, 24, { bevel: 0.8, ...tint }), { w: 0.75 }));
  for (const [x, y] of [
    [-7.6, 1.2],
    [7.6, 1.2],
    [-7.6, 13.4],
    [7.6, 13.4],
  ] as V2[]) {
    S.add(4.1, screw(c, { o: [x, y, 24], u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] }, 0, 0, 0.02, 1.35, true, x < 0 ? 0.5 : -0.6));
  }
  S.add(4.2, draw(c, prism(Z, roundRect(-4.5, 4, 9, 9, 1.2, 3), 24, 114, { bevel: 0.5, ...tint }), { w: 0.8 }));
  // Bearing plate on the column front, carrying both pivots.
  S.add(4.3, draw(c, prism(xz(4), roundRect(-5.8, PZ - 8.5, 11.6, 33, 2.2, 3), 0, 0.6, { bevel: 0.2 }), { w: 0.6 }));
  S.add(4.4, screw(c, front([0, 3.4, PZ + 21.4]), 0, 0, 0, 1.15, true, 0.4));

  /* ---- Stem, behind the plate: moves with the pan ------------------------- */
  let stem = '';
  stem += draw(c, cylinder([K0[0], Y_STEM, K0[1] - 3], [0, 0, 1], 1.3, 166 - (K0[1] - 3)), { w: 0.6 });
  for (const z of [K0[1], K0[1] + LINK_DZ]) stem += draw(c, cylinder([K0[0], Y_STEM + 1.3, z], [0, -1, 0], 2.7, 2.6, { bevel: 0.3 }), { w: 0.6 });
  stem += draw(c, cylinder([K0[0], Y_STEM, 166], [0, 0, 1], 3.1, PAN_Z - 166, { bevel: 0.4 }), { w: 0.65 });
  const pm = panMove(th);
  const pv = shift(c, pm);
  S.add(5, `<g data-stem transform="translate(${f2(pv[0])} ${f2(pv[1])})">${stem}</g>`);

  /* ---- Trip flag, latched behind the plate -------------------------------- */
  const down = rest >= LIMIT ? 1 : 0;
  S.add(5.5, `<g data-flag>${flagSvg(c, down)}</g>`);

  /* ---- Scale plate ----------------------------------------------------------- */
  const outline: V2[] = [];
  for (let i = 0; i <= 80; i++) outline.push(polar(P2, R_OUT, -HALF + (2 * HALF * i) / 80));
  const TAB = 10;
  const tabA = Math.asin(TAB / R_IN);
  const inner = (a0: number, a1: number, n: number) => {
    for (let i = 0; i <= n; i++) outline.push(polar(P2, R_IN, a0 + ((a1 - a0) * i) / n));
  };
  inner(HALF, tabA, 30);
  outline.push([TAB, PZ + 40.4], [TAB - 0.6, PZ + 38.6], [TAB - 2.4, PZ + 38]);
  outline.push([-TAB + 2.4, PZ + 38], [-TAB + 0.6, PZ + 38.6], [-TAB, PZ + 40.4]);
  inner(-tabA, -HALF, 30);
  S.add(6, draw(c, prism(xz(Y_PLATE), outline, 0, -Y_FACE, { bevel: 0.5, topPaint: 'paper' }), { w: 0.85 }));
  const faceClip = outline.map(([x, z]) => [x, Y_FACE, z] as V3);
  S.add(6, `<clipPath id="${uid}-face"><path d="${pathOf(c, faceClip)}"/></clipPath>`);
  // Overrun band from the threshold to full scale.
  const band = (v0: number, v1: number, r0: number, r1: number): V3[] => {
    const o: V3[] = [];
    const n = 24;
    for (let i = 0; i <= n; i++) o.push(onPlate(r1, psiOf(v0 + ((v1 - v0) * i) / n)));
    for (let i = n; i >= 0; i--) o.push(onPlate(r0, psiOf(v0 + ((v1 - v0) * i) / n)));
    return o;
  };
  S.add(6.1, flat(c, band(LIMIT * PER, SPAN, R_RING - 1.7, R_RING), WARN, { opacity: 0.16 }));
  // Graduation ring and ticks, every 5,000 households, majors every 25,000.
  const ring: V3[] = [];
  for (let i = 0; i <= 60; i++) ring.push(onPlate(R_RING, psiOf((SPAN * i) / 60)));
  S.add(6.2, line(c, ring, { w: 0.55 }));
  const minor: V3[][] = [];
  const major: V3[][] = [];
  for (let v = 0; v <= SPAN; v += 5000) {
    const isMajor = v % 25000 === 0;
    const psi = psiOf(v);
    (isMajor ? major : minor).push([onPlate(R_RING, psi), onPlate(isMajor ? R_RING - 7.6 : R_RING - 3.8, psi)]);
  }
  S.add(6.3, lines(c, minor, { w: 0.5 }));
  S.add(6.3, lines(c, major, { w: 1.15, cap: 'butt' }));
  S.add(6.4, line(c, [onPlate(R_RING - 9.6, psiOf(LIMIT * PER)), onPlate(R_RING, psiOf(LIMIT * PER))], { w: 2.2, color: WARN, cap: 'butt' }));
  for (let v = 0; v <= SPAN; v += 25000) {
    const p = onPlate(60.4, psiOf(v));
    const isLimit = v === LIMIT * PER;
    S.add(
      6.5,
      planeText(c, [p[0], p[1], p[2] - 2.5], [1, 0, 0], [0, 0, -1], String(v / 1000), {
        size: 7,
        anchor: 'middle',
        family: 'cond',
        weight: isLimit ? 700 : 600,
        color: isLimit ? WARN : INK.line,
      }),
    );
  }
  S.add(
    6.5,
    planeText(c, onPlate(52.6, 0), [1, 0, 0], [0, 0, -1], '×1000', { size: 3.3, anchor: 'middle', family: 'sans', weight: 600, tracking: 0.4, color: '#4c5057' }),
  );
  // Screws into the column, a hinge screw for the flag, and the two stop pins.
  for (const x of [-3.7, 3.7]) S.add(6.6, screw(c, front([x, Y_FACE, PZ + 43.4]), 0, 0, 0, 1.45, true, x < 0 ? 0.3 : 1.1));
  S.add(6.6, screw(c, front([FLAG_H[0], Y_FACE, FLAG_H[1]]), 0, 0, 0, 1.3, false));
  for (const s of [-1, 1]) {
    const p = polar(P2, STOP_R, s * STOP_A);
    S.add(6.7, draw(c, cylinder([p[0], Y_FACE, p[1]], [0, -1, 0], 1.1, 3.4, { segs: 20 }), { w: 0.6 }));
    S.add(6.75, draw(c, lathe([p[0], Y_FACE - 3.4, p[1]], [0, -1, 0], [[0, 1.8], [0.5, 1.8], [0.9, 1.4, 1], [1.15, 0.7, 1], [1.2, 0]]), { w: 0.6 }));
  }

  /* ---- Crank, pointer and pivot ------------------------------------------------ */
  S.add(7, `<g data-link>${linkSvg(c, th)}</g>`);
  S.add(7.1, `<g data-crank>${crankSvg(c, th)}</g>`);
  S.add(7.2, draw(c, cylinder([0, Y_CRANK, PZ], [0, -1, 0], 6.2, T_CRANK, { bevel: 0.5 }), { w: 0.75 }));
  // Counterweight: a turned bob with a knurled tare nut, built at rest and carried round.
  const b0 = rot([0, PZ - 35], P2, PHI0);
  const yb = Y_CRANK - T_CRANK;
  let bob = draw(c, lathe([b0[0], yb, b0[1]], [0, -1, 0], [[0, 9.6], [4.6, 9.6], [5.4, 9.1, 1], [5.9, 8.2, 1], [6.2, 6.8, 1], [6.2, 0]]), { ink: BOB_INK, w: 0.85 });
  bob += draw(c, cylinder([b0[0], yb - 6.2, b0[1]], [0, -1, 0], 3.7, 2.4, { bevel: 0.3 }), {
    w: 0.6,
    inner: knurl(c, [b0[0], yb - 6.2, b0[1]], [0, -1, 0], 3.7, 0.2, 2.1, 30, { hint: [0, 0, 1] }),
  });
  bob += flat(c, ringPts(front([b0[0], yb - 8.62, b0[1]]), 1.3, 0, 14), INK.ramp[0], { stroke: INK.line, w: 0.4 });
  const bs = bobShift(c, th);
  S.add(7.3, `<g data-bob transform="translate(${f2(bs[0])} ${f2(bs[1])})">${bob}</g>`);
  S.add(7.4, draw(c, lathe([0, yb, PZ], [0, -1, 0], [[0, 4.4], [0.6, 3.6, 1], [1.2, 3.3, 1], [Y_PTR * -1 + yb, 3.3]]), { w: 0.65 }));
  S.add(7.5, `<g data-pointer>${pointerSvg(c, th, uid)}</g>`);
  S.add(7.6, draw(c, lathe([0, Y_PTR - 0.6, PZ], [0, -1, 0], [[0, 2.9], [0.9, 2.9], [1.4, 2.4, 1], [1.9, 1.5, 1], [2.1, 0]]), { lit: true, ink: { ...INK, ...SECTION_LIT.privacy! }, w: 0.65 }));

  /* ---- Pan, its carrier, and the letters ----------------------------------------- */
  let pan = '';
  pan += draw(c, prism(Z, roundRect(-46, -20, 92, 50, 4), PAN_Z, PAN_Z + PAN_T, { bevel: 0.9, bottomBevel: 0.4 }), { w: 0.85 });
  const fall = shift(c, [0, 0, FALL]);
  for (let i = 0; i < MAX; i++) {
    const on = i < rest;
    pan += `<g data-env="${i}"${on ? '' : ` opacity="0" visibility="hidden" transform="translate(${f2(fall[0])} ${f2(fall[1])})"`}>${envelope(c, i)}</g>`;
  }
  S.add(8, `<g data-pan transform="translate(${f2(pv[0])} ${f2(pv[1])})">${pan}</g>`);

  const defs =
    `<defs><filter id="${uid}-halo" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="${f2(c.s * 3.2)}"/></filter>` +
    `<filter id="${uid}-soft-s" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="${f2(c.s * 0.45)}"/></filter></defs>`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    fall,
  };
}

/** One letter, flap side up, at its place in the stack. */
function envelope(c: Camera, i: number): string {
  const [dx, dy, a] = jitter(i);
  const z0 = PAN_Z + PAN_T + i * ENV_T + 0.04;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const L = (u: number, v: number): V2 => [dx + u * ca - v * sa, ENV_Y + dy + u * sa + v * ca];
  const hw = ENV_W / 2;
  const hd = ENV_D / 2;
  const plan = [L(-hw, -hd), L(hw, -hd), L(hw, hd), L(-hw, hd)];
  let out = draw(c, prism(Z, plan, z0, z0 + ENV_T - 0.08, { bevel: 0.3, topPaint: 'paper' }), { w: 0.6 });
  const zt = z0 + ENV_T - 0.06;
  const P = (u: number, v: number): V3 => {
    const p = L(u, v);
    return [p[0], p[1], zt];
  };
  // The sealed flap and the seams of the side flaps.
  out += line(c, [P(-hw + 0.6, hd - 0.5), P(-2, -3.2), P(2, -3.2), P(hw - 0.6, hd - 0.5)], { w: 0.5, color: '#6d727b' });
  out += lines(c, [[P(-hw + 0.6, -hd + 0.5), P(-13, -0.6)], [P(hw - 0.6, -hd + 0.5), P(13, -0.6)]], { w: 0.4, color: INK.faint });
  return out;
}
