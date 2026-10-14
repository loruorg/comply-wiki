/**
 * The gear train: a demonstrator on an upright plate, built like the movement
 * of a mechanical counter. A hand crank turns one driver gear, the control you
 * write once. It meshes with four output gears, one per regime, and each output
 * turns a pointer over its own small dial. Every output moves when the driver
 * moves, each by its own ratio.
 *
 * Camera: front elevation with depth (oblique, receding up and to the right),
 * so every gear lies in a plane drawn true and turns as a plain rotation about
 * its own projected axis. A gear's thickness is its front face plus a few copies
 * stepped back along the depth axis, all sharing one rotating definition.
 */
import {
  type Camera,
  type Face,
  type Ink,
  type V2,
  type V3,
  DEG,
  INK,
  SECTION_LIT,
  Scene,
  box,
  cylinder,
  draw,
  f1,
  f2,
  fillOf,
  fit,
  flat,
  frameAlong,
  hull2,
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
import type { SectionKey } from '@/data/types';

export const W = 640;
export const H = 440;

/* ---- The train (mm) ---------------------------------------------------- */
const M = 1.2; // module
export const ND = 60; // driver teeth
const PA = 20 * DEG; // pressure angle
const RP = (n: number) => (M * n) / 2;
const RA = (n: number) => RP(n) + M;
const RF = (n: number) => RP(n) - 1.25 * M;
const RD = RP(ND);
const CLEAR = RA(ND) + 1.8; // dial plates are cut back to this radius round the driver

/** Output gears: tooth count and the direction of its axis from the driver's, in degrees. */
export const OUTS: { n: number; deg: number }[] = [
  { n: 24, deg: 146 },
  { n: 20, deg: 34 },
  { n: 40, deg: 213 },
  { n: 30, deg: 326 },
];
export const RATIOS = OUTS.map((o) => ND / o.n);

const DIAL = (n: number) => RA(n) + 8.2;
const outC = (i: number): V2 => {
  const o = OUTS[i]!;
  const d = RD + RP(o.n);
  return [d * Math.cos(o.deg * DEG), d * Math.sin(o.deg * DEG)];
};

/* Depths: y grows away from the viewer, the plate's front face is y = 0. */
const Y_DIAL = -1.2;
const Y_GB = -2.6; // gear back face
const Y_GF = -6.6; // gear front face
const T_GEAR = Y_GB - Y_GF;
const Y_COLLAR = -7.6;
const Y_PTR = -8.8; // pointer front face
const Y_ARM_B = -10.8;
const Y_ARM_F = -14.8;
const Y_HUB = -17.2;
const Y_H0 = -17.6; // handle starts
const H_LEN = 24;
const Y_REAR = 30; // back plate front face
const BASE_Y0 = -52;
const BASE_Y1 = 44;
const BASE_T = 14;

/* Crank and detent, in the driver's plan (x right, z up, driver axis at 0, 0). */
export const R_CRANK = 25;
const GAMMA = 80 * DEG; // where the detent roller sits on the driver
const ROLL_R = 2.4;
const PIVOT: V2 = [-13.5, 43];
const NOMINAL: V2 = [(RA(ND) + ROLL_R - 0.9) * Math.cos(GAMMA), (RA(ND) + ROLL_R - 0.9) * Math.sin(GAMMA)];
const LEVER_L = Math.hypot(NOMINAL[0] - PIVOT[0], NOMINAL[1] - PIVOT[1]);
const LEVER_A0 = Math.atan2(NOMINAL[1] - PIVOT[1], NOMINAL[0] - PIVOT[0]);
const CLAMP: [number, number, number, number] = [15, 46.5, 26, 53.5]; // x0 z0 x1 z1
const LEAF_FROM: V2 = [15, 50.2];
const LEAF_AT = LEVER_L - 5.5; // where the leaf presses, along the lever

/* ---- Layout ------------------------------------------------------------ */
function layout() {
  let x0 = -RA(ND);
  let x1 = RA(ND);
  let z0 = -RA(ND);
  let z1 = RA(ND);
  OUTS.forEach((o, i) => {
    const [x, z] = outC(i);
    const r = DIAL(o.n) + 4.6;
    x0 = Math.min(x0, x - r);
    x1 = Math.max(x1, x + r);
    z0 = Math.min(z0, z - r);
    z1 = Math.max(z1, z + r);
  });
  const ZC = -z0 + 13;
  return { PX0: x0 - 8, PX1: x1 + 8, ZC, PH: ZC + z1 + 9 };
}
const L = layout();
export const ZC = L.ZC;
const PX0 = L.PX0;
const PX1 = L.PX1;
const PH = L.PH;

export function camera(): Camera {
  const base = oblique(34, 0.42);
  const pts: V3[] = [
    [PX0 - 10, BASE_Y0, -BASE_T - 4],
    [PX1 + 10, BASE_Y0, -BASE_T - 4],
    [PX1 + 10, BASE_Y1, 0],
    [PX1, Y_REAR + 5, PH],
    [PX0, Y_REAR + 5, PH],
    [PX0, 0, PH],
  ];
  return fit(base, pts, W, H, [24, 26, 22, 26]);
}

/* ---- Light, tones, shadows ------------------------------------------- */
const faceN = (n: V3): Face => ({ pts: [], n });

/** In-plane direction toward the light: world angle in the x-z plane. */
function lightPlane(c: Camera): { phi: number; dir: V2 } {
  const phi = Math.atan2(c.l[2], c.l[0]);
  return { phi, dir: [Math.cos(phi), -Math.sin(phi)] };
}

/** Screen offset of a soft shadow thrown `dy` mm back onto a surface. */
const shadowOff = (c: Camera, dy: number): V2 => [c.s * dy * 0.2, c.s * dy * 0.27];

/* ---- Gear geometry ------------------------------------------------------- */

/** Involute tooth outline, counter-clockwise, tooth centres at a0 + k * 2pi / n. */
export function gearOutline(n: number, a0: number): V2[] {
  const r = RP(n);
  const ra = RA(n);
  const rf = RF(n);
  const rb = r * Math.cos(PA);
  const inv = (a: number) => Math.tan(a) - a;
  const psi = Math.PI / (2 * n) - (0.1 * M) / (2 * r);
  const half = (rho: number) => psi + inv(PA) - inv(Math.acos(Math.min(1, rb / rho)));
  const r0 = Math.max(rb, rf);
  const K = 4;
  const flank = Array.from({ length: K }, (_, j) => r0 + (ra - r0) * Math.pow(j / (K - 1), 0.85));
  const P = (rho: number, t: number): V2 => [rho * Math.cos(t), rho * Math.sin(t)];
  const pts: V2[] = [];
  for (let k = 0; k < n; k++) {
    const c = a0 + (2 * Math.PI * k) / n;
    if (rb > rf) pts.push(P(rf, c - half(rb)));
    for (const rho of flank) pts.push(P(rho, c - half(rho)));
    for (let j = K - 1; j >= 0; j--) pts.push(P(flank[j]!, c + half(flank[j]!)));
    if (rb > rf) pts.push(P(rf, c + half(rb)));
  }
  return pts;
}

/** Rounds the corners at the given indices with a short quadratic blend. */
function roundCorners(pts: V2[], at: number[], r: number): V2[] {
  const out: V2[] = [];
  pts.forEach((p, i) => {
    if (!at.includes(i)) {
      out.push(p);
      return;
    }
    const a = pts[(i - 1 + pts.length) % pts.length]!;
    const b = pts[(i + 1) % pts.length]!;
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ka = Math.min(r, da * 0.45) / da;
    const kb = Math.min(r, db * 0.45) / db;
    const s: V2 = [p[0] + (a[0] - p[0]) * ka, p[1] + (a[1] - p[1]) * ka];
    const e: V2 = [p[0] + (b[0] - p[0]) * kb, p[1] + (b[1] - p[1]) * kb];
    for (let j = 0; j <= 4; j++) {
      const t = j / 4;
      const u = 1 - t;
      out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]);
    }
  });
  return out;
}

/** The driver's six windows: rim, six tapered spokes, hub. */
function driverWindows(spokes: number): V2[][] {
  const rh = 11;
  const rr = RF(ND) - 4.4;
  const wh = (rho: number) => 3.5 - (1.0 * (rho - rh)) / (rr - rh);
  const off = (rho: number) => Math.asin(wh(rho) / rho);
  const out: V2[][] = [];
  for (let k = 0; k < spokes; k++) {
    const s0 = Math.PI / 2 + (2 * Math.PI * k) / spokes;
    const s1 = s0 + (2 * Math.PI) / spokes;
    const P = (rho: number, t: number): V2 => [rho * Math.cos(t), rho * Math.sin(t)];
    const pts: V2[] = [];
    const corners: number[] = [];
    corners.push(pts.length);
    pts.push(P(rh, s0 + off(rh)));
    corners.push(pts.length);
    pts.push(P(rr, s0 + off(rr)));
    const a0 = s0 + off(rr);
    const a1 = s1 - off(rr);
    const n = Math.ceil((a1 - a0) / (3 * DEG));
    for (let j = 1; j < n; j++) pts.push(P(rr, a0 + ((a1 - a0) * j) / n));
    corners.push(pts.length);
    pts.push(P(rr, a1));
    corners.push(pts.length);
    pts.push(P(rh, s1 - off(rh)));
    const b0 = s1 - off(rh);
    const b1 = s0 + off(rh);
    const m = Math.max(2, Math.ceil((b0 - b1) / (6 * DEG)));
    for (let j = 1; j < m; j++) pts.push(P(rh, b0 + ((b1 - b0) * j) / m));
    out.push(roundCorners(pts, corners, 2.4));
  }
  return out;
}

const circle2 = (cx: number, cz: number, r: number, n: number): V2[] =>
  Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cz + r * Math.sin((i / n) * Math.PI * 2)] as V2);

/** Tooth phases: a gap on the detent at rest, every output meshed to the driver. */
export function phases(): { driver: number; outs: number[] } {
  const ad = GAMMA + Math.PI / ND;
  const outs = OUTS.map((o) => {
    const b = o.deg * DEG;
    const e = b - ad;
    return b + Math.PI + (e * ND) / o.n + Math.PI / o.n;
  });
  return { driver: ad, outs };
}

/* ---- Rotating planar parts ------------------------------------------------ */

const STEP = 0.8;

interface Spin {
  defs: string;
  a: string;
  b: string;
  f: string;
  centre: V2;
}

/**
 * A flat part that turns in a plane parallel to the plate. One definition
 * holds the outline and the rotation; the depth copies, the outline copies
 * and the front face all point at it, so the page script turns the whole part
 * with one attribute. The side tone is a gradient held still on the screen by
 * an opposite rotation, so the lit edge stays toward the light.
 */
function spin(
  c: Camera,
  id: string,
  key: string,
  ctrW: V2,
  yFront: number,
  thick: number,
  plan: V2[],
  holes: V2[][],
  deg: number,
  ink: Ink,
  lit: boolean,
  frontFill?: string,
): Spin {
  const P = (p: V2): V3 => [ctrW[0] + p[0], yFront, ctrW[1] + p[1]];
  let d = pathOf(c, plan.map(P));
  for (const h of holes) d += pathOf(c, h.map(P));
  const ctr = project(c, [ctrW[0], yFront, ctrW[1]]);
  const rot = `rotate(${f2(deg)} ${f2(ctr[0])} ${f2(ctr[1])})`;
  const back = `rotate(${f2(-deg)} ${f2(ctr[0])} ${f2(ctr[1])})`;
  const R = c.s * Math.max(...plan.map((p) => Math.hypot(p[0], p[1])));
  const lp = lightPlane(c);
  const stops = [0, 0.2, 0.4, 0.6, 0.8, 1]
    .map((o) => {
      const a = lp.phi + Math.acos(1 - 2 * o);
      return `<stop offset="${o}" stop-color="${fillOf(c, faceN([Math.cos(a), 0, Math.sin(a)]), ink, lit)}"/>`;
    })
    .join('');
  const g = `${id}-g`;
  const defs =
    `<linearGradient id="${g}" data-rotg="${key}" gradientUnits="userSpaceOnUse" x1="${f1(ctr[0] + lp.dir[0] * R)}" y1="${f1(ctr[1] + lp.dir[1] * R)}" x2="${f1(ctr[0] - lp.dir[0] * R)}" y2="${f1(ctr[1] - lp.dir[1] * R)}" gradientTransform="${back}">${stops}</linearGradient>` +
    `<g id="${id}" data-rot="${key}" transform="${rot}"><path d="${d}" fill-rule="evenodd"/></g>`;
  const lineC = lit ? ink.litLine : ink.line;
  let a = '';
  let b = '';
  const steps: number[] = [];
  for (let t = thick; t > 1e-6; t -= STEP) steps.push(t);
  for (const t of steps) {
    const [dx, dy] = shift(c, [0, t, 0]);
    const tr = `translate(${f2(dx)} ${f2(dy)})`;
    a += `<use href="#${id}" transform="${tr}" fill="none" stroke="${lineC}" stroke-width="1.7" stroke-linejoin="round"/>`;
    b += `<use href="#${id}" transform="${tr}" fill="url(#${g})" stroke="url(#${g})" stroke-width=".6" stroke-linejoin="round"/>`;
  }
  const face = frontFill ?? fillOf(c, faceN([0, -1, 0]), ink, lit);
  const f = `<use href="#${id}" fill="${face}" stroke="${lineC}" stroke-width=".8" stroke-linejoin="round"/>`;
  return { defs, a, b, f, centre: ctr };
}

/** A thin flat part fixed to the plate: a few stepped copies under its face. */
function slab(c: Camera, pts: V3[], thick: number, face: string, side: string, w = 0.75): string {
  let out = '';
  const steps: number[] = [];
  for (let t = thick; t > 1e-6; t -= 0.6) steps.push(t);
  for (const t of steps) {
    const [dx, dy] = shift(c, [0, t, 0]);
    out += `<path d="${pathOf(c, pts)}" transform="translate(${f2(dx)} ${f2(dy)})" fill="none" stroke="${INK.line}" stroke-width="${f2(w * 2)}" stroke-linejoin="round"/>`;
  }
  for (const t of steps) {
    const [dx, dy] = shift(c, [0, t, 0]);
    out += `<path d="${pathOf(c, pts)}" transform="translate(${f2(dx)} ${f2(dy)})" fill="${side}" stroke="${side}" stroke-width=".5" stroke-linejoin="round"/>`;
  }
  return out + `<path d="${pathOf(c, pts)}" fill="${face}" stroke="${INK.line}" stroke-width="${w}" stroke-linejoin="round"/>`;
}

/* ---- Detent ------------------------------------------------------------------ */

function segDist(p: V2, a: V2, b: V2): number {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy)));
  return Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t);
}

/**
 * Lever angle (world radians) at which the roller just rests on the driver,
 * sampled over one tooth pitch of forward rotation.
 */
function detentTable(samples: number): number[] {
  const ph = phases();
  const base = gearOutline(ND, ph.driver);
  const out: number[] = [];
  for (let i = 0; i < samples; i++) {
    const w = (-2 * Math.PI * (i / samples)) / ND;
    const cw = Math.cos(w);
    const sw = Math.sin(w);
    const pts = base.map(([x, z]) => [x * cw - z * sw, x * sw + z * cw] as V2);
    const near = pts.map(([x, z]) => Math.hypot(x - NOMINAL[0], z - NOMINAL[1]) < 9);
    const hits = (lam: number) => {
      const p: V2 = [PIVOT[0] + LEVER_L * Math.cos(lam), PIVOT[1] + LEVER_L * Math.sin(lam)];
      for (let k = 0; k < pts.length; k++) {
        const j = (k + 1) % pts.length;
        if ((near[k] || near[j]) && segDist(p, pts[k]!, pts[j]!) < ROLL_R) return true;
      }
      return Math.hypot(p[0], p[1]) < RA(ND);
    };
    let lo = LEVER_A0 - 0.2;
    let hi = LEVER_A0 + 0.2;
    for (let it = 0; it < 40; it++) {
      const mid = (lo + hi) / 2;
      if (hits(mid)) lo = mid;
      else hi = mid;
    }
    out.push(hi);
  }
  return out;
}

/** The leaf spring, from its clamp to where it bears on the lever. Front and back edges. */
export function leafSvg(c: Camera, lam: number): string {
  const ca = Math.cos(lam);
  const sa = Math.sin(lam);
  // Bears on the lever's upper edge, which is 2.9 mm off its centre line there.
  const u = LEAF_AT;
  const v = 4.4 - (1.9 * u) / LEVER_L + 0.45;
  const tip: V2 = [PIVOT[0] + u * ca - v * sa, PIVOT[1] + u * sa + v * ca];
  const from: V2 = LEAF_FROM;
  const dir: V2 = [-1, -0.16];
  const k = Math.hypot(tip[0] - from[0], tip[1] - from[1]) * 0.5;
  const ctl: V2 = [from[0] + dir[0] * k, from[1] + dir[1] * k];
  const pts: V2[] = [];
  for (let j = 0; j <= 10; j++) {
    const t = j / 10;
    const q = 1 - t;
    pts.push([q * q * from[0] + 2 * q * t * ctl[0] + t * t * tip[0], q * q * from[1] + 2 * q * t * ctl[1] + t * t * tip[1]]);
  }
  // A strip 0.8 mm thick in the plane, as deep as the gear.
  const off = (p: V2, i: number, s: number): V2 => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(pts.length - 1, i + 1)]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = -(b[1] - a[1]) / l;
    let nz = (b[0] - a[0]) / l;
    if (nz < 0) {
      nx = -nx;
      nz = -nz;
    }
    return [p[0] + nx * s, p[1] + nz * s];
  };
  const upper = pts.map((p, i) => off(p, i, 0.45));
  const lower = pts.map((p, i) => off(p, i, -0.45));
  const at = (p: V2, y: number): V3 => [p[0], y, ZC + p[1]];
  const ribbon = [...upper.map((p) => at(p, Y_GF)), ...upper.slice().reverse().map((p) => at(p, Y_GB))];
  const strip = [...upper.map((p) => at(p, Y_GF)), ...lower.slice().reverse().map((p) => at(p, Y_GF))];
  return (
    `<path d="${pathOf(c, ribbon)}" fill="#c3c8d0" stroke="${INK.line}" stroke-width=".6" stroke-linejoin="round"/>` +
    `<path d="${pathOf(c, strip)}" fill="#eef0f3" stroke="${INK.line}" stroke-width=".6" stroke-linejoin="round"/>`
  );
}

/* ---- The whole figure ---------------------------------------------------- */

export interface GearLive {
  /** Rotation centres in the SVG, per rotating key. */
  centres: Record<string, V2>;
  ratios: number[];
  /** Crank radius on screen, and the crank axis at the handle's mid depth. */
  crankPx: number;
  grip: V2;
  /** Lever rotation over one tooth pitch, SVG degrees from its seated angle. */
  detent: number[];
  lever: V2;
  lam0: number;
  leverA0: number;
}

/* ---- Words ---------------------------------------------------------------- */

const MINUS = '\u2212';
const turnsOf = (t: number) => Math.round(t * 100) / 100;

/** The live readout, true to the model: turns counted from the crank angle. */
export function readoutOf(t: number): string {
  const r = turnsOf(t);
  if (r === 0) return 'Crank 0.00 turn · no regime moved';
  const n = Math.abs(r);
  return `Crank ${r < 0 ? MINUS : ''}${n.toFixed(2)} ${n > 1 ? 'turns' : 'turn'} · ${OUTS.length} regimes moved`;
}

export function spokenOf(t: number): string {
  const r = turnsOf(t);
  if (r === 0) return 'Crank at zero. No regime has moved.';
  const n = Math.abs(r);
  return `Crank ${n} ${n > 1 ? 'turns' : 'turn'} ${r < 0 ? 'back' : 'forward'}. All ${OUTS.length} regimes moved.`;
}

export function crankAt(turns: number): V2 {
  const a = turns * Math.PI * 2;
  return [R_CRANK * Math.sin(a), R_CRANK * Math.cos(a)];
}

/** The lever's world angle for a crank position, from the sampled table. */
export function lamAt(table: number[], turns: number): number {
  const p = turns * ND;
  const f = p - Math.floor(p);
  const x = f * table.length;
  const i = Math.floor(x) % table.length;
  const j = (i + 1) % table.length;
  const t = x - Math.floor(x);
  return table[i]! * (1 - t) + table[j]! * t;
}

export function buildGears(opts: { section: SectionKey; rest: number; spokes: number; id: string }): { svg: string; live: GearLive } {
  const c = camera();
  setDetail(c.s);
  const P = opts.id;
  const lit: Ink = { ...INK, ...SECTION_LIT[opts.section]! };
  const S = new Scene();
  const toward: V3 = [0, -1, 0];
  const front = (o: V3) => frameAlong(o, toward, [0, 0, 1]);
  const plateF = (y: number) => ({ o: [0, y, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: [0, -1, 0] as V3 });
  const blur = `url(#${P}-soft)`;
  const blurS = `url(#${P}-soft-s)`;
  const ph = phases();
  const rest = opts.rest;
  const at = (x: number, y: number, z: number): V3 => [x, y, ZC + z];

  /* ---- Base, feet, floor shadow ------------------------------------------- */
  const bx0 = PX0 - 10;
  const bx1 = PX1 + 10;
  S.add(0, `<path d="${pathOf(c, [[bx0 - 6, BASE_Y0 + 4, -BASE_T - 4], [bx1 + 10, BASE_Y0 + 4, -BASE_T - 4], [bx1 + 18, BASE_Y1 + 10, -BASE_T - 4], [bx0 + 4, BASE_Y1 + 10, -BASE_T - 4]])}" fill="#1d2129" fill-opacity=".16" filter="url(#${P}-halo)"/>`);
  for (const [x, y] of [
    [bx1 - 14, BASE_Y1 - 14],
    [bx0 + 14, BASE_Y0 + 14],
    [bx1 - 14, BASE_Y0 + 14],
  ] as V2[]) {
    S.add(0.5, draw(c, cylinder([x, y, -BASE_T], [0, 0, -1], 6, 3.6, { segs: 28 }), { w: 0.7, ink: { ...INK, ramp: ['#5c616b', '#8a9099', '#b4b9c1'] } }));
  }
  S.add(1, draw(c, box(bx0, BASE_Y0, -BASE_T, bx1, BASE_Y1, 0, { bevel: 1.8, paint: 'tint' }), { w: 0.9 }));

  // Nameplate on the base front, the one engraved label.
  const npx = (PX0 + PX1) / 2;
  S.add(1.1, draw(c, prism(plateF(BASE_Y0), roundRect(npx - 24, -11.2, 48, 8.4, 1.3), 0, 0.8, { bevel: 0.3 }), { w: 0.65 }));
  S.add(1.2, screw(c, front([npx - 20.8, BASE_Y0 - 0.8, -7]), 0, 0, 0, 1.15, true, 0.5));
  S.add(1.2, screw(c, front([npx + 20.8, BASE_Y0 - 0.8, -7]), 0, 0, 0, 1.15, true, 1.3));
  S.add(1.3, planeText(c, [npx, BASE_Y0 - 0.82, -8.45], [1, 0, 0], [0, 0, -1], 'NIST CSF 2.0', { size: 3.9, anchor: 'middle', family: 'cond', weight: 650, tracking: 0.45, color: '#3a3f48' }));

  /* ---- Back plate, pillars, front plate -------------------------------- */
  const corners: V2[] = [
    [PX0 + 8, 8],
    [PX1 - 8, 8],
    [PX0 + 8, PH - 8],
    [PX1 - 8, PH - 8],
  ];
  S.add(2, draw(c, prism(plateF(Y_REAR + 5), roundRect(PX0, 0, PX1 - PX0, PH, 4), 0, 5, { bevel: 1, paint: 'tint' }), { w: 0.85 }));
  for (const [x, z] of corners) {
    S.add(2.1, draw(c, cylinder([x, Y_REAR, z], toward, 3.8, Y_REAR - 5, { segs: 24, paint: 'tint' }), { w: 0.65 }));
    S.add(2.15, draw(c, cylinder([x, Y_REAR, z], toward, 4.8, 2, { segs: 28, paint: 'tint' }), { w: 0.6 }));
  }
  S.add(2.2, draw(c, prism(plateF(5), roundRect(PX0, 0, PX1 - PX0, PH, 4), 0, 5, { bevel: 1.2, paint: 'tint' }), { w: 0.95 }));
  for (const [x, z] of corners) {
    S.add(2.3, draw(c, cylinder([x, 0, z], toward, 3.4, 0.6, { segs: 24 }), { w: 0.55 }));
    S.add(2.31, screw(c, front([x, -0.6, z]), 0, 0, 0, 2.3, true, x < 0 ? 0.5 : -0.5));
  }

  /* ---- Angle brackets at the foot of the plate ---------------------------- */
  for (const xm of [PX0 + 30, PX1 - 30]) {
    const bw = 15;
    const vert = box(xm - bw / 2, -2.4, 0, xm + bw / 2, 0, 19, { bevel: 0.5 });
    // The foot runs forward from the face of the upright leg, so it is drawn after it.
    const foot = box(xm - bw / 2, -17, 0, xm + bw / 2, -2.4, 2.4, { bevel: 0.5 });
    S.add(2.5, draw(c, vert, { w: 0.75 }));
    S.add(2.55, draw(c, foot, { w: 0.75 }));
    S.add(2.6, screw(c, front([xm, -2.4, 12.4]), 0, 0, 0, 1.9, true, 0.7));
    S.add(2.6, screw(c, { o: [xm, -10.5, 2.4], u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] }, 0, 0, 0, 1.9, true, -0.4));
  }

  /* ---- Dial plates ------------------------------------------------------- */
  const ticksMinor: V3[][] = [];
  const ticksMajor: V3[][] = [];
  const zeros: V3[][] = [];
  OUTS.forEach((o, i) => {
    const [ox, oz] = outC(i);
    const R = DIAL(o.n);
    const b = o.deg * DEG;
    const lugs = [b + 100 * DEG, b - 100 * DEG];
    const lugD = R + 1.2;
    const lugR = 3.6;
    // Outline: a disc with two lugs, cut back round the driver. Star-shaped
    // about the dial centre, so it is sampled as a radius per direction.
    const N = 220;
    const pts: V3[] = [];
    const D = Math.hypot(ox, oz);
    const toDriver = Math.atan2(-oz, -ox);
    for (let k = 0; k < N; k++) {
      const t = (k / N) * Math.PI * 2;
      let r = R;
      for (const la of lugs) {
        const d = Math.atan2(Math.sin(t - la), Math.cos(t - la));
        const s = lugD * Math.sin(d);
        if (Math.abs(s) < lugR && Math.cos(d) > 0) r = Math.max(r, lugD * Math.cos(d) + Math.sqrt(lugR * lugR - s * s));
      }
      const dd = Math.atan2(Math.sin(t - toDriver), Math.cos(t - toDriver));
      const q = D * Math.sin(dd);
      if (Math.abs(q) < CLEAR && Math.cos(dd) > 0) {
        const near = D * Math.cos(dd) - Math.sqrt(CLEAR * CLEAR - q * q);
        r = Math.min(r, near);
      }
      pts.push(at(ox + r * Math.cos(t), Y_DIAL, oz + r * Math.sin(t)));
    }
    S.add(3, slab(c, pts, -Y_DIAL, INK.paper, '#c9ced6', 0.7));
    for (const la of lugs) {
      S.add(3.1, screw(c, front(at(ox + lugD * Math.cos(la), Y_DIAL, oz + lugD * Math.sin(la))), 0, 0, 0, 1.55, true, la));
    }
    // Ring and graduation: 20 divisions, a heavy index at zero, all of it on
    // the plate where the plate is not cut away.
    const rRing = R - 1.3;
    const onPlate = (x: number, z: number, m = 0) => Math.hypot(x, z) > CLEAR + m;
    // Walked from the middle of the cut, so the graduated arc is one run that
    // starts and stops exactly on the cut edge.
    const ring: V3[] = [];
    const edge = (t0: number, t1: number) => {
      let a = t0;
      let z = t1;
      for (let it = 0; it < 30; it++) {
        const m = (a + z) / 2;
        if (onPlate(ox + rRing * Math.cos(m), oz + rRing * Math.sin(m))) z = m;
        else a = m;
      }
      return z;
    };
    const tb = b + Math.PI;
    const N2 = 240;
    let first = -1;
    let last = -1;
    for (let k = 0; k <= N2; k++) {
      const t = tb + (k / N2) * Math.PI * 2;
      if (onPlate(ox + rRing * Math.cos(t), oz + rRing * Math.sin(t))) {
        if (first < 0) first = k;
        last = k;
      }
    }
    const ta = edge(tb + ((first - 1) / N2) * Math.PI * 2, tb + (first / N2) * Math.PI * 2);
    const te = edge(tb + ((last + 1) / N2) * Math.PI * 2, tb + (last / N2) * Math.PI * 2);
    const nArc = Math.ceil(((te - ta) / (Math.PI * 2)) * N2);
    for (let k = 0; k <= nArc; k++) {
      const t = ta + ((te - ta) * k) / nArc;
      ring.push(at(ox + rRing * Math.cos(t), Y_DIAL - 0.02, oz + rRing * Math.sin(t)));
    }
    S.add(3.2, line(c, ring, { w: 0.55 }));
    for (let k = 0; k < 20; k++) {
      const t = b + (k / 20) * Math.PI * 2;
      const major = k % 5 === 0;
      const r1 = k === 0 ? R - 5.6 : major ? R - 4.4 : R - 3.1;
      const p0: V2 = [ox + rRing * Math.cos(t), oz + rRing * Math.sin(t)];
      const p1: V2 = [ox + r1 * Math.cos(t), oz + r1 * Math.sin(t)];
      if (!onPlate(p0[0], p0[1], 1.2) || !onPlate(p1[0], p1[1], 1.2)) continue;
      const seg = [at(p0[0], Y_DIAL - 0.02, p0[1]), at(p1[0], Y_DIAL - 0.02, p1[1])];
      (k === 0 ? zeros : major ? ticksMajor : ticksMinor).push(seg);
    }
    // Stamped number beside the dial, outside its index.
    const nr = R + 5.4;
    const np: V2 = [ox + nr * Math.cos(b), oz + nr * Math.sin(b)];
    S.add(3.3, planeText(c, at(np[0], -0.02, np[1] - 1.9), [1, 0, 0], [0, 0, -1], String(i + 1), { size: 5.4, anchor: 'middle', family: 'cond', weight: 700, color: '#3a3f48' }));
  });
  S.add(3.25, lines(c, ticksMinor, { w: 0.45 }));
  S.add(3.25, lines(c, ticksMajor, { w: 0.85, cap: 'butt' }));
  S.add(3.25, lines(c, zeros, { w: 1.5, cap: 'butt' }));

  /* ---- Shadows the train throws on the plate ---------------------------------- */
  const so = shadowOff(c, 4.6);
  const gearShadow = (x: number, z: number, r: number, inner = 0) => {
    const ring = (rr: number) => pathOf(c, ringPts(front(at(x, 0, z)), rr, 0.01, 64).slice(0, -1));
    return `<path d="${ring(r)}${inner ? ring(inner) : ''}" fill-rule="evenodd" transform="translate(${f2(so[0])} ${f2(so[1])})" fill="#1d2129" fill-opacity=".2" filter="${blur}"/>`;
  };
  S.add(4, gearShadow(0, 0, RA(ND), RF(ND) - 4.4) + gearShadow(0, 0, 11));
  OUTS.forEach((o, i) => S.add(4, gearShadow(outC(i)[0], outC(i)[1], RA(o.n))));

  /* ---- Detent clamp block, behind the leaf ------------------------------- */
  const [kx0, kz0, kx1, kz1] = CLAMP;
  S.add(4.2, `<path d="${pathOf(c, roundRect(kx0, kz0, kx1 - kx0, kz1 - kz0, 1.2).map(([x, z]) => at(x, 0, z)))}" transform="translate(${f2(so[0])} ${f2(so[1])})" fill="#1d2129" fill-opacity=".18" filter="${blurS}"/>`);
  S.add(4.3, draw(c, prism(plateF(0), roundRect(kx0, ZC + kz0, kx1 - kx0, kz1 - kz0, 1.2), 0, -Y_GF + 0.4, { bevel: 0.6 }), { w: 0.75 }));
  S.add(4.31, screw(c, front(at(kx0 + 6.6, Y_GF - 0.4, (kz0 + kz1) / 2 + 1.6)), 0, 0, 0, 1.25, true, 0.9));
  S.add(4.31, screw(c, front(at(kx1 - 2.4, Y_GF - 0.4, (kz0 + kz1) / 2 - 1.6)), 0, 0, 0, 1.25, true, 0.2));

  /* ---- Gears ---------------------------------------------------------------- */
  const restD = rest * 360;
  const driver = spin(c, `${P}-d`, 'd', [0, ZC], Y_GF, T_GEAR, gearOutline(ND, ph.driver), driverWindows(opts.spokes), restD, lit, true);
  const outs = OUTS.map((o, i) => {
    const [x, z] = outC(i);
    const holes: V2[][] = [];
    const nh = o.n >= 40 ? 6 : o.n >= 30 ? 5 : o.n >= 24 ? 4 : 0;
    const hr = o.n >= 40 ? 3.3 : o.n >= 30 ? 2.7 : 2.0;
    const hd = (RF(o.n) + 5.4) / 2;
    for (let k = 0; k < nh; k++) {
      const t = o.deg * DEG + Math.PI / nh + (k * 2 * Math.PI) / nh;
      holes.push(circle2(hd * Math.cos(t), hd * Math.sin(t), hr, 24));
    }
    return spin(c, `${P}-o${i}`, `o${i}`, [x, ZC + z], Y_GF, T_GEAR, gearOutline(o.n, ph.outs[i]!), holes, -restD * RATIOS[i]!, INK, false);
  });
  const all = [driver, ...outs];
  S.add(5, all.map((g) => g.a).join(''));
  S.add(5.1, all.map((g) => g.b).join(''));
  S.add(5.2, all.map((g) => g.f).join(''));
  // Fine turned lines on the faces: a chamfer ring inside each root circle.
  S.add(5.3, line(c, ringPts(front(at(0, 0, 0)), RF(ND) - 1.6, -Y_GF + 0.01, 120), { w: 0.5, color: lit.litLine, opacity: 0.45 }));
  OUTS.forEach((o, i) => S.add(5.3, line(c, ringPts(front(at(outC(i)[0], 0, outC(i)[1])), RF(o.n) - 1.4, -Y_GF + 0.01, 72), { w: 0.45, color: INK.faint })));

  /* ---- Detent lever and roller ------------------------------------------- */
  const table = detentTable(48);
  const lam0 = table[0]!;
  const lamRest = lamAt(table, rest);
  const pivS = project(c, at(PIVOT[0], Y_GF, PIVOT[1]));
  const leverRot = (lam: number) => `rotate(${f2(-(lam - lam0) / DEG)} ${f2(pivS[0])} ${f2(pivS[1])})`;
  {
    const ca = Math.cos(lam0);
    const sa = Math.sin(lam0);
    const end: V2 = [PIVOT[0] + LEVER_L * ca, PIVOT[1] + LEVER_L * sa];
    const body = hull2([...circle2(PIVOT[0], PIVOT[1], 4.4, 36), ...circle2(end[0], end[1], 2.5, 24)]);
    let g = draw(c, prism({ o: [0, Y_GB, 0], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] }, body.map(([x, z]) => [x, ZC + z] as V2), 0.2, -Y_GF + Y_GB + 0.2, { bevel: 0.45 }), { w: 0.75 });
    g += draw(c, cylinder(at(end[0], Y_GB - 0.2, end[1]), toward, ROLL_R, 4.8, { segs: 28, bevel: 0.35 }), { w: 0.7, ink: { ...INK, ramp: ['#8f959e', '#c4c9d0', '#eceef1'] } });
    g += flat(c, ringPts(front(at(end[0], 0, end[1])), 0.95, -Y_GB + 0.2 + 4.82, 14), INK.ramp[0], { stroke: INK.line, w: 0.4 });
    S.add(6, `<g data-lever transform="${leverRot(lamRest)}">${g}</g>`);
  }
  S.add(6.1, `<g data-leaf>${leafSvg(c, lamRest)}</g>`);
  S.add(6.2, draw(c, cylinder(at(PIVOT[0], Y_GF - 0.2, PIVOT[1]), toward, 3.1, 0.9, { segs: 28, bevel: 0.3 }), { w: 0.65 }));
  S.add(6.25, screw(c, front(at(PIVOT[0], Y_GF - 1.1, PIVOT[1])), 0, 0, 0, 2.1, true, 0.35));

  /* ---- Output centres: bush, pointer, washer, clip, stud ------------------- */
  const ptrShadow = shadowOff(c, Y_DIAL - Y_PTR);
  const pointers = OUTS.map((o, i) => {
    const [x, z] = outC(i);
    const R = DIAL(o.n);
    const b = o.deg * DEG;
    const u: V2 = [Math.cos(b), Math.sin(b)];
    const n: V2 = [-u[1], u[0]];
    const p = (along: number, side: number): V2 => [u[0] * along + n[0] * side, u[1] * along + n[1] * side];
    const tail = 4.4;
    const plan: V2[] = [
      p(R - 2.1, 0),
      p(R - 4.2, 0.42),
      p(2.2, 0.95),
      ...Array.from({ length: 11 }, (_, k) => {
        const t = Math.PI * 0.25 + (k / 10) * Math.PI * 1.5;
        return p(-tail + 2.3 * Math.cos(t), 2.3 * Math.sin(t));
      }),
      p(2.2, -0.95),
      p(R - 4.2, -0.42),
    ];
    return spin(c, `${P}-p${i}`, `p${i}`, [x, ZC + z], Y_PTR, 0.6, plan, [], -restD * RATIOS[i]!, { ...INK, ramp: ['#23272e', '#2e333b', '#474d57'] }, false, '#2a2e36');
  });
  OUTS.forEach((_, i) => {
    const [x, z] = outC(i);
    // A bronze bush pressed into the gear, proud of its face.
    S.add(7, draw(c, cylinder(at(x, Y_GF, z), toward, 4.3, Y_GF - Y_COLLAR, { segs: 32, bevel: 0.3 }), { w: 0.65, ink: { ...INK, ramp: ['#b9a98a', '#ddd3bf', '#f6f1e6'] } }));
    S.add(7.1, `<use href="#${P}-p${i}" transform="translate(${f2(ptrShadow[0])} ${f2(ptrShadow[1])})" fill="#1d2129" fill-opacity=".22" filter="${blurS}"/>`);
    S.add(7.2, pointers[i]!.a + pointers[i]!.f);
    // Washer, retaining clip in the stud's groove, and the stud end.
    S.add(7.3, draw(c, cylinder(at(x, Y_PTR, z), toward, 3.1, 0.5, { segs: 28 }), { w: 0.6 }));
    const cf = front(at(x, 0, z));
    const clipOuter = ringPts(cf, 2.5, -Y_PTR + 0.5, 28, -0.6 + i, 4.9 + i);
    const clipInner = ringPts(cf, 1.45, -Y_PTR + 0.5, 20, -0.6 + i, 4.9 + i).reverse();
    S.add(7.4, flat(c, [...clipOuter, ...clipInner], '#4a4f58', { stroke: INK.line, w: 0.4 }));
    S.add(7.5, draw(c, lathe(at(x, Y_PTR - 0.5, z), toward, [[0, 1.4], [0.5, 1.4], [0.9, 1.0, 1], [1.1, 0]]), { w: 0.55 }));
  });

  /* ---- Driver hub boss --------------------------------------------------------- */
  S.add(8, draw(c, lathe(at(0, Y_GF, 0), toward, [[0, 10.2], [0.4, 9.8, 1], [0.6, 8.6], [3.1, 8.6], [3.6, 8.0, 1], [3.6, 0]]), { w: 0.75, lit: true, ink: lit }));

  /* ---- Crank ------------------------------------------------------------------- */
  const armPlan = hull2([...circle2(0, 0, 7.6, 40), ...circle2(0, R_CRANK, 5.0, 32)]);
  const arm = spin(c, `${P}-arm`, 'arm', [0, ZC], Y_ARM_F, Y_ARM_B - Y_ARM_F, armPlan, [], restD, INK, false);
  const armShadow = shadowOff(c, Y_ARM_B - Y_GF + 1.5);
  S.add(9, `<use href="#${P}-arm" transform="translate(${f2(armShadow[0])} ${f2(armShadow[1])})" fill="#1d2129" fill-opacity=".2" filter="${blur}"/>`);
  S.add(9.1, arm.a + arm.b + arm.f);
  S.add(9.2, draw(c, cylinder(at(0, Y_ARM_F, 0), toward, 6.2, Y_ARM_F - Y_HUB, { segs: 40, bevel: 0.5 }), { w: 0.75 }));
  S.add(9.3, draw(c, lathe(at(0, Y_HUB, 0), toward, [[0, 4.2], [1.6, 4.2], [2.2, 3.6, 1], [2.8, 2.4, 1], [3.1, 0]]), { w: 0.7 }));

  // Handle: a pin through the arm, a washer, and a turned grip that spins free on the pin.
  const h0 = crankAt(0);
  const hRest = crankAt(rest);
  const ht = [c.s * (hRest[0] - h0[0]), -c.s * (hRest[1] - h0[1])];
  let hg = '';
  hg += draw(c, cylinder(at(h0[0], Y_ARM_F, h0[1]), toward, 2.5, Y_ARM_F - Y_H0 + 0.2, { segs: 24 }), { w: 0.6 });
  hg += draw(c, cylinder(at(h0[0], Y_H0 + 0.6, h0[1]), toward, 4.1, 0.6, { segs: 28 }), { w: 0.6 });
  const grip = lathe(at(h0[0], Y_H0, h0[1]), toward, [
    [0, 3.4],
    [0.7, 4.4, 1],
    [1.8, 4.9, 1],
    [H_LEN - 3.2, 4.9],
    [H_LEN - 1.9, 4.5, 1],
    [H_LEN - 0.9, 3.6, 1],
    [H_LEN - 0.25, 2.2, 1],
    [H_LEN, 0, 1],
  ]);
  hg += draw(c, grip, { w: 0.85, inner: knurl(c, at(h0[0], Y_H0, h0[1]), toward, 4.9, 4.2, H_LEN - 5.2, 44, { hint: [0, 0, 1] }) });
  // Grooves that bound the knurl, front halves only.
  // The seen half of a ring round the grip: centred on the direction that faces the viewer.
  const groove = (s: number) => {
    const tv = Math.atan2(c.v[2], c.v[0]);
    const g = at(h0[0], Y_H0 - s, h0[1]);
    return Array.from({ length: 25 }, (_, k) => {
      const t = tv - Math.PI / 2 + (k / 24) * Math.PI;
      return [g[0] + 4.93 * Math.cos(t), g[1], g[2] + 4.93 * Math.sin(t)] as V3;
    });
  };
  hg += line(c, groove(3.9), { w: 0.5, color: INK.faint });
  hg += line(c, groove(H_LEN - 4.9), { w: 0.5, color: INK.faint });
  const gm = project(c, at(h0[0], Y_H0 - H_LEN / 2, h0[1]));
  hg += `<circle data-grip cx="${f1(gm[0])}" cy="${f1(gm[1])}" r="14" fill="#000" fill-opacity="0"/>`;
  S.add(10, `<g data-handle transform="translate(${f2(ht[0])} ${f2(ht[1])})">${hg}</g>`);

  const defs =
    `<defs><filter id="${P}-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f2(c.s * 1.3)}"/></filter>` +
    `<filter id="${P}-soft-s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f2(c.s * 0.45)}"/></filter>` +
    `<filter id="${P}-halo" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="${f1(c.s * 6)}"/></filter>` +
    all.map((g) => g.defs).join('') +
    arm.defs +
    pointers.map((p) => p.defs).join('') +
    `</defs>`;

  const centres: Record<string, V2> = { d: driver.centre, arm: arm.centre };
  outs.forEach((g, i) => (centres[`o${i}`] = g.centre));
  pointers.forEach((g, i) => (centres[`p${i}`] = g.centre));
  const live: GearLive = {
    centres,
    ratios: RATIOS,
    crankPx: c.s * R_CRANK,
    grip: project(c, at(0, Y_H0 - H_LEN / 2, 0)),
    detent: table,
    lever: pivS,
    lam0,
    leverA0: LEVER_A0,
  };
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    live,
  };
}
