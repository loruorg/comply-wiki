/**
 * The annunciator panel. Four guarded toggle switches, one per trigger, each
 * under the capsule of the regime that trigger pulls in, and a master caution
 * that lights with any of them. Lift a guard, throw the switch, and the
 * capsule above it lights: one deal, one switch, one more regime.
 *
 * Camera: a front elevation with depth (oblique, receding up and to the
 * right), so the panel face is true and the guards, toggles and capsules
 * stand off it.
 */
import {
  type Camera,
  type Ink,
  type Solid,
  type V2,
  type V3,
  DEG,
  INK,
  SECTION_LIT,
  Scene,
  cylinder,
  dot,
  draw,
  f1,
  f2,
  fit,
  flat,
  frameAlong,
  hull2,
  knurl,
  lathe,
  line,
  lines,
  oblique,
  pathOf2,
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
export const H = 420;

/* ---- Layout, mm. Panel face at y = 0; toward the viewer is -y. ---------- */
const PX = 134; // half width of the panel plate
const PZ0 = -72;
const PZ1 = 70;
const PT = 6;
/** Switch columns, left to right. */
export const XS = [-38, 8, 54, 100];
const PITCH = 46;
const ZS = -10; // toggle pivot height
const ZC = 40; // capsule centre height
const CW2 = 16; // capsule bezel half width
const CH2 = 13.5;
const CT = 6; // capsule standoff
const WW2 = 13; // legend window half width
const WH2 = 9.5;
const WD = 2.6; // window recess
const MC: V2 = [-92, 41]; // master caution centre (x, z)
const KN: V2 = [-92, -14]; // dimmer knob centre
const SZ0 = -58; // label strip
const SZ1 = -47;
const BASE_T = 1.6;
const BASE_Y = -BASE_T;
const PIV_Y = -7.5;
const BUSH_Y = -9.5;
export const T_OFF = -34 * DEG;
export const T_ON = 34 * DEG;
const HY = -6.5; // hinge pin
const HZ = ZS + 15;
export const OPEN = 100 * DEG;
const GW = 10.2; // guard half width
const GR = 4.2; // guard ear radius about the pin
const LR = 4.7; // hinge lug radius
const LT = 2.2; // lug thickness
const MT = 1.6; // master cap travel when pressed

/** Shadow offset per mm of standoff, (x, z): light from the upper left. */
const SH: V2 = [0.3, -0.4];

const GUARD_INK: Ink = { ...INK, ramp: ['#9ea5b0', '#cdd2d9', '#eceef1'] };
/** A lit capsule on paper: a pale core inside a saturated amber body, in the sector hue. */
const GLOW = ['#fff8f0', '#f8d6b4', '#e6a06a', '#d27f45'];
const GLOW_WALL: [string, string] = ['#c9773f', '#f0c39b'];
const UNLIT = { glass: '#d9dde2', wall: ['#b4bac3', '#e9ebee'] as [string, string], legend: '#6c727b' };

export function camera(): Camera {
  const base = oblique(40, 0.36);
  const pts: V3[] = [
    [-PX, 0, PZ0],
    [PX, PT, PZ0],
    [PX, PT, PZ1],
    [-PX, PT, PZ1],
    [-PX, 0, PZ1],
    [PX, 0, PZ0],
  ];
  return fit(base, pts, W, H, [28, 36, 30, 36]);
}

/* ---- Small geometry helpers --------------------------------------------- */

const toward: V3 = [0, -1, 0];
const front = (o: V3) => frameAlong(o, toward, [0, 0, 1]);
/** Plan (x, z) on the panel face, extruded toward the viewer. */
const faceF = { o: [0, 0, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: [0, -1, 0] as V3 };
/** Plan (y, z) extruded along +x, from x0. */
const sideF = (x0: number) => ({ o: [x0, 0, 0] as V3, u: [0, 1, 0] as V3, w: [0, 0, 1] as V3, a: [1, 0, 0] as V3 });

function norm2(a: V2): V2 {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
}

/** Rounds the corners of a convex polygon: radius per vertex, 0 keeps it sharp. */
function fillet(pts: V2[], radii: number[], n = 4): V2[] {
  const out: V2[] = [];
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const P = pts[i]!;
    const r = radii[i] ?? 0;
    if (r <= 0) {
      out.push(P);
      continue;
    }
    const A = pts[(i - 1 + N) % N]!;
    const B = pts[(i + 1) % N]!;
    const u1 = norm2([A[0] - P[0], A[1] - P[1]]);
    const u2 = norm2([B[0] - P[0], B[1] - P[1]]);
    const half = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))) / 2;
    const d = r / Math.tan(half);
    const bis = norm2([u1[0] + u2[0], u1[1] + u2[1]]);
    const k = r / Math.sin(half);
    const C: V2 = [P[0] + bis[0] * k, P[1] + bis[1] * k];
    const a0 = Math.atan2(P[1] + u1[1] * d - C[1], P[0] + u1[0] * d - C[0]);
    const a1 = Math.atan2(P[1] + u2[1] * d - C[1], P[0] + u2[0] * d - C[0]);
    let da = a1 - a0;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    for (let j = 0; j <= n; j++) {
      const t = a0 + (da * j) / n;
      out.push([C[0] + r * Math.cos(t), C[1] + r * Math.sin(t)]);
    }
  }
  return out;
}

/** Soft shadow of a set of points cast onto the plane y = y0. */
function shadowOf(c: Camera, pts: V3[], y0: number, opacity: number, filter: string): string {
  const scr = pts.map((p) => {
    const h = y0 - p[1];
    return project(c, [p[0] + SH[0] * h, y0, p[2] + SH[1] * h]);
  });
  return `<path d="${pathOf2(hull2(scr))}" fill="#1d2129" fill-opacity="${opacity}" filter="url(#${filter})"/>`;
}

const rectPts = (x0: number, z0: number, x1: number, z1: number, y: number): V3[] => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
];

/* ---- The guard and the lever, redrawn by the page script as they move --- */

/**
 * Side profile of the guard, (Y, Z) about the hinge pin, closed. A box lid:
 * front plate, bottom end, and a nose swept round the pin so the cover clears
 * the base plate as it swings up.
 */
const GPLAN: V2[] = (() => {
  const A: V2 = [3.2, -30];
  const B: V2 = [-19, -30];
  const C: V2 = [-19, -9];
  // Where the chamfer from C runs tangent onto the ear, wrapped into (-pi, pi].
  let aT = Math.atan2(C[1], C[0]) - Math.acos(GR / Math.hypot(C[0], C[1]));
  if (aT <= -Math.PI) aT += Math.PI * 2;
  const aB = Math.acos(A[0] / GR);
  const arc: V2[] = [];
  const m = 10;
  for (let k = 0; k <= m; k++) {
    const a = aT + ((aB - aT) * k) / m;
    arc.push([GR * Math.cos(a), GR * Math.sin(a)]);
  }
  return fillet([A, B, C, ...arc], [0.8, 3, 3, ...arc.map(() => 0)], 4);
})();

/** World (y, z) of a guard profile point at swing angle phi. */
function swing(Y: number, Z: number, phi: number): [number, number] {
  const cs = Math.cos(phi);
  const sn = Math.sin(phi);
  return [HY + Y * cs + Z * sn, HZ - Y * sn + Z * cs];
}

function guardSolid(cx: number, phi: number): Solid {
  const plan = GPLAN.map(([Y, Z]) => swing(Y, Z, phi));
  return prism(sideF(cx - GW), plan, 0, GW * 2, { bevel: 0.7, bottomBevel: 0.7 });
}

function leverSolid(cx: number, th: number): Solid {
  const d: V3 = [0, -Math.cos(th), Math.sin(th)];
  return lathe(
    [cx, PIV_Y, ZS],
    d,
    [
      [1.8, 1.3],
      [9.6, 1.55, 1],
      [13.2, 2.1, 1],
      [15.6, 2.6, 1],
      [16.9, 2.55, 1],
      [17.6, 2.1, 1],
      [18.0, 1.2, 1],
      [18.15, 0],
    ],
    { segs: 28, hint: [1, 0, 0] },
  );
}

export const leverAngle = (t: number): number => T_OFF + (T_ON - T_OFF) * t;

/** The lever at travel t (0 down, 1 up). */
export function leverSvg(c: Camera, i: number, t: number): string {
  return draw(c, leverSolid(XS[i]!, leverAngle(t)), { w: 0.75 });
}

/** The guard at swing g (0 closed, 1 open), with the field pressed into its face. */
export function guardSvg(c: Camera, i: number, g: number): string {
  const cx = XS[i]!;
  const phi = OPEN * g;
  let out = draw(c, guardSolid(cx, phi), { ink: GUARD_INK, w: 0.85 });
  const nFront: V3 = [0, -Math.cos(phi), Math.sin(phi)];
  if (dot(nFront, c.v) > 0.08) {
    const fy = -19.04;
    const field = roundRect(cx - GW + 2.6, -26.6, (GW - 2.6) * 2, 15.4, 1.6, 3).map(([x, Z]) => {
      const [y, z] = swing(fy, Z, phi);
      return [x, y, z] as V3;
    });
    out += flat(c, field, 'none', { stroke: '#8d949e', w: 0.5 });
  }
  return out;
}

/** Shadows the guard and lever throw on the base plate. */
export function castSvg(c: Camera, id: string, i: number, g: number, t: number): string {
  const cx = XS[i]!;
  const gp: V3[] = [];
  const phi = OPEN * g;
  for (const [Y, Z] of GPLAN) {
    const [y, z] = swing(Y, Z, phi);
    gp.push([cx - GW, y, z], [cx + GW, y, z]);
  }
  const th = leverAngle(t);
  const tip: V3 = [cx, PIV_Y - 17 * Math.cos(th), ZS + 17 * Math.sin(th)];
  const lp: V3[] = [];
  for (const dx of [-2.2, 2.2]) for (const dz of [-2.2, 2.2]) lp.push([cx + dx, BUSH_Y, ZS + dz], [tip[0] + dx, tip[1], tip[2] + dz]);
  return shadowOf(c, gp, BASE_Y, 0.13, `${id}-soft`) + shadowOf(c, lp, BASE_Y, 0.16, `${id}-soft-s`);
}

/* ---- The whole figure ------------------------------------------------------ */

export interface PanelLive {
  id: string;
  /** Hit rectangle per switch column, x0 y0 x1 y1 in SVG units. */
  cols: [number, number, number, number][];
  master: [number, number, number, number];
  /** Screen shift of the master cap at full press. */
  press: V2;
  /** Focus marker shift per column. */
  focus: number[];
}

export interface PanelOpts {
  id: string;
  legends: string[];
  rest: boolean[];
  section: SectionKey;
}

export function buildPanel(o: PanelOpts): { svg: string; live: PanelLive } {
  const c = camera();
  setDetail(c.s);
  const sec = SECTION_LIT[o.section]!;
  const S = new Scene();
  const id = o.id;
  const soft = `${id}-soft`;
  const softS = `${id}-soft-s`;
  const anyLit = o.rest.some(Boolean);

  /* ---- Panel plate and its quarter-turn fasteners ---------------------- */
  S.add(0, draw(c, prism({ ...faceF, o: [0, PT, 0] }, roundRect(-PX, PZ0, PX * 2, PZ1 - PZ0, 5), 0, PT, { bevel: 1.4, paint: 'tint' }), { w: 0.9 }));
  for (const [x, z] of [
    [-PX + 9, PZ0 + 9],
    [PX - 9, PZ0 + 9],
    [-PX + 9, PZ1 - 9],
    [PX - 9, PZ1 - 9],
  ] as V2[]) {
    S.add(1, draw(c, cylinder([x, 0, z], toward, 3.6, 0.5, { segs: 28, paint: 'tint' }), { w: 0.6 }));
    S.add(1.1, screw(c, front([x, -0.5, z]), 0, 0, 0, 2.5, true, x < 0 ? -0.9 : 0.7));
  }

  /* ---- Label strip: the one engraved label, a number under each switch --- */
  const sx0 = XS[0]! - 21;
  const sx1 = XS[3]! + 21;
  S.add(2, shadowOf(c, rectPts(sx0, SZ0, sx1, SZ1, -1), 0, 0.12, softS));
  S.add(3, draw(c, prism(faceF, roundRect(sx0, SZ0, sx1 - sx0, SZ1 - SZ0, 1.6), 0, 1, { bevel: 0.3 }), { w: 0.7 }));
  S.add(3.1, screw(c, front([sx0 + 4.6, -1, (SZ0 + SZ1) / 2]), 0, 0, 0, 1.25, true, 0.4));
  S.add(3.1, screw(c, front([sx1 - 4.6, -1, (SZ0 + SZ1) / 2]), 0, 0, 0, 1.25, true, 1.1));
  const ticks: V3[][] = [];
  XS.forEach((x, i) => {
    ticks.push([[x, -1.02, SZ1 - 0.35], [x, -1.02, SZ1 - 2.2]]);
    S.add(
      3.2,
      planeText(c, [x, -1.02, SZ0 + 2.3], [1, 0, 0], [0, 0, -1], String(i + 1), {
        size: 5.6,
        anchor: 'middle',
        family: 'cond',
        weight: 650,
        color: '#3a3f48',
      }),
    );
  });
  S.add(3.2, lines(c, ticks, { w: 0.6, color: '#3a3f48', cap: 'butt' }));

  /* ---- Dimmer knob: a printed arc of ticks, nut, knurled knob --------------- */
  const [kx, kz] = KN;
  const kf = front([kx, 0, kz]);
  const a0 = -45 * DEG;
  const a1 = 225 * DEG;
  S.add(4, line(c, ringPts(kf, 14.6, 0.02, 64, a0, a1), { w: 0.55, color: '#4c5057' }));
  const kt: V3[][] = [];
  for (let k = 0; k <= 10; k++) {
    const t = a0 + ((a1 - a0) * k) / 10;
    const r1 = k % 5 === 0 ? 17.6 : 16.4;
    kt.push([[kx + 14.6 * Math.cos(t), -0.02, kz + 14.6 * Math.sin(t)], [kx + r1 * Math.cos(t), -0.02, kz + r1 * Math.sin(t)]]);
  }
  S.add(4, lines(c, kt, { w: 0.6, color: '#4c5057', cap: 'butt' }));
  S.add(4.1, shadowOf(c, ringPts(kf, 10.4, 12, 32), 0, 0.16, soft));
  S.add(4.2, draw(c, cylinder([kx, 0, kz], toward, 8.6, 0.6, { bevel: 0.2 }), { w: 0.6 }));
  S.add(4.3, draw(c, prism(kf, hexPlan(5.9), 0.6, 2.9, { bevel: 0.45 }), { w: 0.7 }));
  // Skirt and knurled body are two turned parts, so each draws as one solid.
  S.add(4.35, draw(c, cylinder([kx, -2.9, kz], toward, 10.6, 1.4, { bevel: 0.35 }), { w: 0.75 }));
  const knob = lathe([kx, -4.3, kz], toward, [
    [0, 7.6],
    [6.2, 7.6],
    [7.0, 6.8, 1],
    [7.35, 5.6, 1],
    [7.45, 0],
  ]);
  S.add(4.4, draw(c, knob, { w: 0.85, inner: knurl(c, [kx, -4.3, kz], toward, 7.6, 0.3, 6.0, 50, { hint: [0, 0, 1] }) }));
  const ka = 50 * DEG;
  S.add(
    4.5,
    line(c, [[kx + 2.0 * Math.sin(ka), -11.77, kz + 2.0 * Math.cos(ka)], [kx + 5.0 * Math.sin(ka), -11.77, kz + 5.0 * Math.cos(ka)]], { w: 1.2, color: INK.line }),
  );
  // A white index on the skirt, the mark that reads against the printed arc.
  S.add(4.5, line(c, [[kx + 8.6 * Math.sin(ka), -4.32, kz + 8.6 * Math.cos(ka)], [kx + 10.2 * Math.sin(ka), -4.32, kz + 10.2 * Math.cos(ka)]], { w: 1.1, color: INK.line }));

  /* ---- Master caution: a push-to-reset capsule in a screwed collar --------- */
  const [mx, mz] = MC;
  S.add(5, shadowOf(c, rectPts(mx - 23, mz - 17, mx + 23, mz + 17, -9), 0, 0.15, soft));
  S.add(5.1, draw(c, prism(faceF, roundRect(mx - 23, mz - 17, 46, 34, 2.8), 0, 2.4, { bevel: 0.6 }), { w: 0.8 }));
  S.add(5.2, screw(c, front([mx - 20.4, -2.4, mz + 14.4]), 0, 0, 0, 1.25, true, 0.5));
  S.add(5.2, screw(c, front([mx + 20.4, -2.4, mz - 14.4]), 0, 0, 0, 1.25, true, -0.6));
  const capFront = -9;
  const capPlan = roundRect(mx - 18, mz - 13, 36, 26, 2);
  const capClip = hull2(
    [...capPlan.map(([x, z]) => [x, -2.4, z] as V3), ...capPlan.map(([x, z]) => [x, -14, z] as V3)].map((p) => project(c, p)),
  );
  const mWin = { x0: mx - 15, x1: mx + 15, z0: mz - 9.5, z1: mz + 9.5 };
  const mGlassY = capFront + 2;
  const mLegend = (color: string) => legendSvg(c, ['MASTER', 'CAUTION'], mx, mGlassY, mz, 5.6, color);
  const press = shift(c, [0, MT, 0]);
  S.add(
    5.5,
    `<clipPath id="${id}-mclip"><path d="${pathOf2(capClip)}"/></clipPath><g clip-path="url(#${id}-mclip)"><g data-press>` +
      draw(c, prism(faceF, capPlan, 2.4, -capFront, { bevel: 0.8 }), { w: 0.85 }) +
      windowSvg(c, mWin, capFront, 2, mLegend(UNLIT.legend), `<g data-lit="m" opacity="${anyLit ? 1 : 0}">${litWindow(c, mWin, capFront, 2, mLegend(sec.litLine), id)}</g>`) +
      `</g></g>`,
  );

  /* ---- Capsules: square bezel, recessed legend window -------------------- */
  XS.forEach((x, i) => {
    S.add(6, shadowOf(c, rectPts(x - CW2, ZC - CH2, x + CW2, ZC + CH2, -CT), 0, 0.15, soft));
    S.add(6.1, draw(c, prism(faceF, roundRect(x - CW2, ZC - CH2, CW2 * 2, CH2 * 2, 2.2), 0, CT, { bevel: 0.9 }), { w: 0.85 }));
    const win = { x0: x - WW2, x1: x + WW2, z0: ZC - WH2, z1: ZC + WH2 };
    const legend = (color: string) => legendSvg(c, legendLines(o.legends[i]!), x, -CT + WD, ZC, 6.2, color);
    S.add(
      6.2,
      windowSvg(c, win, -CT, WD, legend(UNLIT.legend), `<g data-lit="${i}" opacity="${o.rest[i] ? 1 : 0}">${litWindow(c, win, -CT, WD, legend(sec.litLine), id)}</g>`),
    );
  });

  /* ---- Switch columns ---------------------------------------------------- */
  const live: PanelLive = { id, cols: [], master: [0, 0, 0, 0], press, focus: [] };
  XS.forEach((cx, i) => {
    const k = 10 + i;
    const g = o.rest[i] ? 1 : 0;
    // Base plate with two screws below the guard.
    S.add(k, shadowOf(c, rectPts(cx - 14, ZS - 30, cx + 14, ZS + 21, BASE_Y), 0, 0.12, softS));
    S.add(k + 0.01, draw(c, prism(faceF, roundRect(cx - 14, ZS - 30, 28, 51, 2.4), 0, BASE_T, { bevel: 0.45 }), { w: 0.75 }));
    S.add(k + 0.02, screw(c, front([cx - 8.6, BASE_Y, ZS - 25]), 0, 0, 0, 1.45, true, 0.5));
    S.add(k + 0.02, screw(c, front([cx + 8.6, BASE_Y, ZS - 25]), 0, 0, 0, 1.45, true, -0.4));
    S.add(k + 0.03, `<g data-cast="${i}">${castSvg(c, id, i, g, g)}</g>`);
    // Hinge lug on the far side of the guard.
    S.add(k + 0.04, draw(c, prism(sideF(cx - GW - 0.25 - LT), lugPlan(), 0, LT, { bevel: 0.35, bottomBevel: 0.35 }), { w: 0.7 }));
    // Washer, hex nut and threaded bushing, with the boot the lever comes out of.
    S.add(k + 0.05, draw(c, cylinder([cx, BASE_Y, ZS], toward, 6.6, 0.7, { bevel: 0.2 }), { w: 0.6 }));
    S.add(k + 0.06, draw(c, prism(front([cx, 0, ZS]), hexPlan(6.1), -BASE_Y + 0.7, 5.0, { bevel: 0.5 }), { w: 0.7 }));
    S.add(k + 0.07, draw(c, cylinder([cx, -5.0, ZS], toward, 3.6, -BUSH_Y - 5.0, { bevel: 0.25 }), { w: 0.7 }));
    const thr: string[] = [];
    for (let y = -5.5; y > BUSH_Y + 0.5; y -= 0.62) thr.push(line(c, ringPts(front([cx, 0, ZS]), 3.62, -y, 28, -40 * DEG, 125 * DEG), { w: 0.4, color: '#6b717b', opacity: 0.7 }));
    S.add(k + 0.08, thr.join(''));
    S.add(
      k + 0.09,
      draw(c, lathe([cx, BUSH_Y, ZS], toward, [[0, 2.8], [0.5, 2.6, 1], [1.0, 2.0, 1], [1.35, 1.1, 1], [1.45, 0]], { segs: 28 }), { w: 0.65 }),
    );
    S.add(k + 0.1, `<g data-lever="${i}">${leverSvg(c, i, g)}</g>`);
    S.add(k + 0.2, `<g data-guard="${i}">${guardSvg(c, i, g)}</g>`);
    // Near lug, with the head of the hinge pin.
    S.add(k + 0.3, draw(c, prism(sideF(cx + GW + 0.25), lugPlan(), 0, LT, { bevel: 0.35, bottomBevel: 0.35 }), { w: 0.75 }));
    S.add(k + 0.31, draw(c, cylinder([cx + GW + 0.25 + LT, HY, HZ], [1, 0, 0], 1.7, 0.6, { segs: 20, bevel: 0.2 }), { w: 0.6 }));

    // Hit area: the whole column, capsule to label strip.
    const tl = project(c, [cx - PITCH / 2 + 1, 0, ZC + CH2 + 4]);
    const br = project(c, [cx + PITCH / 2 - 1, 0, SZ0 - 2]);
    live.cols.push([Number(f1(tl[0])), Number(f1(tl[1])), Number(f1(br[0])), Number(f1(br[1]))]);
    live.focus.push(Number(f2(project(c, [cx, 0, 0])[0] - project(c, [XS[0]!, 0, 0])[0])));
  });

  /* ---- Focus marker, shown only to a keyboard ----------------------------- */
  const [fx0, fy0, fx1, fy1] = live.cols[0]!;
  const fr = 5;
  S.add(
    30,
    `<g data-focus opacity="0"><path d="M${fx0 + fr} ${fy0}H${fx1 - fr}Q${fx1} ${fy0} ${fx1} ${fy0 + fr}V${fy1 - fr}Q${fx1} ${fy1} ${fx1 - fr} ${fy1}H${fx0 + fr}Q${fx0} ${fy1} ${fx0} ${fy1 - fr}V${fy0 + fr}Q${fx0} ${fy0} ${fx0 + fr} ${fy0}Z" fill="none" stroke="${INK.line}" stroke-width="1.2" stroke-dasharray="4 3"/></g>`,
  );

  const mtl = project(c, [mx - 23, 0, mz + 17]);
  const mbr = project(c, [mx + 23, 0, mz - 17]);
  live.master = [Number(f1(mtl[0])), Number(f1(mtl[1])), Number(f1(mbr[0])), Number(f1(mbr[1]))];

  const defs =
    `<defs><filter id="${soft}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f2(c.s * 1.5)}"/></filter>` +
    `<filter id="${softS}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f2(c.s * 0.6)}"/></filter>` +
    `<radialGradient id="${id}-glow" cx=".5" cy=".46" r=".64"><stop offset="0" stop-color="${GLOW[0]}"/><stop offset=".3" stop-color="${GLOW[1]}"/><stop offset=".74" stop-color="${GLOW[2]}"/><stop offset="1" stop-color="${GLOW[3]}"/></radialGradient></defs>`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    live,
  };
}

/* ---- Parts shared by the build ---------------------------------------------- */

/** A long legend goes on two lines, split at its last space, as capsules print them. */
function legendLines(s: string): string[] {
  const k = s.lastIndexOf(' ');
  return s.length > 7 && k > 0 ? [s.slice(0, k), s.slice(k + 1)] : [s];
}

/** Legend lines centred on (x, z) in the glass plane y. */
function legendSvg(c: Camera, rows: string[], x: number, y: number, z: number, size: number, color: string): string {
  const gap = size * 1.12;
  const cap = size * 0.7;
  return rows
    .map((t, k) => {
      const base = z + ((rows.length - 1) / 2 - k) * gap - cap / 2;
      return planeText(c, [x, y, base], [1, 0, 0], [0, 0, -1], t, { size, anchor: 'middle', family: 'cond', weight: 750, color, tracking: 0.3 });
    })
    .join('');
}

function hexPlan(r: number): V2[] {
  const pts: V2[] = [];
  for (let k = 0; k < 6; k++) {
    const t = Math.PI / 6 + (k * Math.PI) / 3;
    pts.push([r * Math.cos(t), r * Math.sin(t)]);
  }
  return pts;
}

/** Hinge lug profile, (y, z): rises from the base plate and rounds over the pin. */
function lugPlan(): V2[] {
  const back = BASE_Y - HY;
  const pts: V2[] = [[HY + back, HZ + LR]];
  const m = 12;
  for (let k = 0; k <= m; k++) {
    const a = Math.PI / 2 + (Math.PI * k) / m;
    pts.push([HY + LR * Math.cos(a), HZ + LR * Math.sin(a)]);
  }
  pts.push([HY + back, HZ - LR]);
  return pts;
}

interface Win {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/**
 * A legend window recessed `depth` behind a face at y = yFace: the glass, the
 * two inner walls that show (left and bottom), the legend, then the lit layer
 * and the opening's edge on top.
 */
function windowSvg(c: Camera, w: Win, yFace: number, depth: number, legend: string, litLayer: string): string {
  const yg = yFace + depth;
  let out = flat(c, rectPts(w.x0, w.z0, w.x1, w.z1, yFace - 0.01), UNLIT.glass);
  out += walls(c, w, yFace, yg, UNLIT.wall);
  out += legend;
  out += litLayer;
  out += flat(c, rectPts(w.x0, w.z0, w.x1, w.z1, yFace - 0.02), 'none', { stroke: INK.line, w: 0.6 });
  return out;
}

function walls(c: Camera, w: Win, yFace: number, yg: number, tones: [string, string]): string {
  // The far edges are trimmed where the opening's own edge hides them, so
  // no sliver of wall shows past the corner of the window.
  const d = shift(c, [0, yg - yFace, 0]);
  const trimZ = -d[1] / c.s;
  const trimX = d[0] / c.s;
  const left: V3[] = [
    [w.x0, yFace, w.z0],
    [w.x0, yFace, w.z1],
    [w.x0, yg, w.z1 - trimZ],
    [w.x0, yg, w.z0],
  ];
  const bottom: V3[] = [
    [w.x0, yFace, w.z0],
    [w.x1, yFace, w.z0],
    [w.x1 - trimX, yg, w.z0],
    [w.x0, yg, w.z0],
  ];
  return flat(c, left, tones[0]) + flat(c, bottom, tones[1]);
}

function litWindow(c: Camera, w: Win, yFace: number, depth: number, legend: string, id: string): string {
  const yg = yFace + depth;
  return flat(c, rectPts(w.x0, w.z0, w.x1, w.z1, yFace - 0.01), `url(#${id}-glow)`) + walls(c, w, yFace, yg, GLOW_WALL) + legend;
}

