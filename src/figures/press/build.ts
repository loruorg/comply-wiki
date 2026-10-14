/**
 * The seal press: a cast-iron desk embosser of the kind a notary or a company
 * secretary keeps. The dies belong to the outside firm, and they are the only
 * way a report gets its mark: pull the lever, the ram drives the upper die
 * onto the sheet, and the sheet comes out with a raised seal.
 *
 * Camera: a cabinet oblique front elevation, so the C-frame's profile and the
 * lever's arc are drawn true. The lever turns in the x-z plane; the page
 * script rebuilds it with the same functions each frame, so its faces keep
 * the right shading as it turns. Ram, dies, cap and sheet only translate.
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
  at,
  box,
  circlePlan,
  cylinder,
  draw,
  f1,
  f2,
  fit,
  flat,
  hull2,
  knurl,
  lathe,
  line,
  lines,
  oblique,
  pathOf,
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

export const W = 640;
export const H = 440;

/* ---- Dimensions (mm) ----------------------------------------------------
   x runs from the mouth of the throat (left) to the back of the press, y away
   from the viewer, z up. The die axis is x = 0, y = 0. */
const FY = 24; // half thickness of the C-frame casting
const FOOT = 19; // underside of the casting, top of the foot flange
const JAW = 36; // top of the lower jaw
const ARM0 = 76; // underside of the upper arm
const ARM1 = 98; // top of the upper arm
const SPINE = 60; // back of the throat
const BACK = 96; // back of the spine
const DIE_R = 19.5;
const HOLD_R = 22;
const DIE_H = 5;
const HOLD_H = 6;
export const SHEET_Z = JAW + HOLD_H + DIE_H + 0.4; // top of the sheet, lying on the lower die
const RAM_R = 8;
const FLANGE_Z = 100.5; // top of the boss flange
const BOSS_Z = 110;
const BUSH_Z = 112;
const CAP_H = 5;
const CAP_R = 11;
/** Pivot pin, in the x-z plane. */
export const PIVOT = { x: 32, z: 134 };
const ROLL_S = 32; // nose roller, along the lever from the pivot
const ROLL_T = -4.2;
const ROLL_R = 3.8;
/** Lever angle above level at rest. Pressed, the lever is level. */
export const PHI0 = 23 * DEG;
const LEVER_L = 156; // pivot to the centre of the ball
const KNOB_R = 11.5;
const BAR_TAIL = -24;
const BAR_END = LEVER_L - 16;
const BAR_Y = 5; // half thickness of the lever bar
const LUG_Y0 = 7;
const LUG_Y1 = 13;
/** Right edge of the sheet when it is home against the stop. */
const SHEET_EDGE = 40;
const SHEET_W = 112;
const SHEET_Y0 = -40;
const SHEET_Y1 = 60;
/** How far the sheet slides out of the throat to show its seal. */
export const SHEET_OUT = -66;
const SEAL_R = 18.2;

export const LIT: Ink = { ...INK, ...SECTION_LIT.attest! };

/* ---- Lever geometry ------------------------------------------------------ */

/** A point on the lever: s along it from the pivot toward the knob, t across it (up). */
export function leverPt(phi: number, s: number, t: number): V2 {
  const c = Math.cos(phi);
  const sn = Math.sin(phi);
  return [PIVOT.x - s * c + t * sn, PIVOT.z + s * sn + t * c];
}

/** Height of the ram cap's top face: the lowest point of the nose roller. */
const capTop = (phi: number): number => PIVOT.z + ROLL_S * Math.sin(phi) + ROLL_T * Math.cos(phi) - ROLL_R;
const CAP_TOP_CLOSED = capTop(0);
/** Gap between the upper die and the sheet, in mm, for a lever angle. */
export const gapAt = (phi: number): number => capTop(phi) - CAP_TOP_CLOSED;
export const GAP0 = gapAt(PHI0);

export function knobCentre(phi: number): V3 {
  const [x, z] = leverPt(phi, LEVER_L, 0);
  return [x, 0, z];
}

export function pivotScreen(c: Camera): V2 {
  return project(c, [PIVOT.x, 0, PIVOT.z]);
}

export const KNOB_R_MM = KNOB_R;

/* ---- Camera --------------------------------------------------------------- */

export function camera(): Camera {
  const base = oblique(36, 0.5);
  const pts: V3[] = [
    [-66, -38, 0],
    [114, -38, 0],
    [114, 38, 13],
    [-66, 38, 13],
    [-66, -38, 13],
    [SHEET_EDGE - SHEET_W + SHEET_OUT, SHEET_Y0, SHEET_Z],
    [SHEET_EDGE - SHEET_W + SHEET_OUT, SHEET_Y1, SHEET_Z],
  ];
  for (const phi of [0, PHI0]) {
    const k = knobCentre(phi);
    pts.push([k[0] - KNOB_R, 0, k[2]], [k[0], 0, k[2] + KNOB_R], [k[0], 0, k[2] - KNOB_R]);
  }
  const c = fit(base, pts, W, H, [50, 50, 42, 50]);
  setDetail(c.s);
  return c;
}

/* ---- Frames ---------------------------------------------------------------- */

/** Plan in the x-z plane, extruded toward the viewer from y = yBack. */
const xz = (yBack: number): Frame => ({ o: [0, yBack, 0], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] });
/** Plan in the x-y plane, extruded up. */
const xy: Frame = { o: [0, 0, 0], u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] };
/** A plane facing the viewer at o: plan (p, q) is (x + p, z + q). */
const front = (o: V3): Frame => ({ o, u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] });
/** A plane facing up at o: plan (p, q) is (x + p, y + q). */
const top = (o: V3): Frame => ({ o, u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] });
const UP: V3 = [0, 0, 1];
const TOWARD: V3 = [0, -1, 0];

function arc(out: V2[], cx: number, cz: number, r: number, a0: number, a1: number, n: number): void {
  for (let i = 0; i <= n; i++) {
    const t = (a0 + ((a1 - a0) * i) / n) * DEG;
    out.push([cx + r * Math.cos(t), cz + r * Math.sin(t)]);
  }
}

/** The C-frame's profile: a deep throat between a lower jaw and an upper arm. */
function framePlan(): V2[] {
  const p: V2[] = [[-40, FOOT]];
  arc(p, BACK - 4, FOOT + 4, 4, -90, 0, 4);
  arc(p, BACK - 18, ARM1 - 18, 18, 0, 90, 10);
  arc(p, -20, ARM1 - 6, 6, 90, 180, 5);
  arc(p, -20, ARM0 + 6, 6, 180, 270, 5);
  arc(p, SPINE - 10, ARM0 - 10, 10, 90, 0, 6);
  arc(p, SPINE - 10, JAW + 10, 10, 0, -90, 6);
  arc(p, -35, JAW - 5, 5, 90, 180, 5);
  return p;
}

/** A hex nut or bolt head along an axis. */
function hex(o: V3, axis: V3, r: number, h: number, hint: V3, rot = Math.PI / 6): ReturnType<typeof prism> {
  const a = axis;
  let u: V3 = [hint[1] * a[2] - hint[2] * a[1], hint[2] * a[0] - hint[0] * a[2], hint[0] * a[1] - hint[1] * a[0]];
  const l = Math.hypot(u[0], u[1], u[2]) || 1;
  u = [u[0] / l, u[1] / l, u[2] / l];
  const w: V3 = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
  return prism({ o, u, w, a }, circlePlan(0, 0, r, 6, rot), 0, h, { bevel: Math.min(0.6, h * 0.3) });
}

/* ---- Moving parts, shared with the page script ----------------------------- */

function barPlan(phi: number): V2[] {
  const pts: V2[] = [];
  for (const [s0, r] of [
    [BAR_TAIL, 6],
    [BAR_END, 3.9],
  ] as const) {
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      pts.push(leverPt(phi, s0 + r * Math.cos(a), r * Math.sin(a)));
    }
  }
  return hull2(pts);
}

/**
 * The lever at an angle: the nose roller that bears on the ram cap, the
 * tapered bar, the roller pin and the turned ferrule that carries the ball.
 */
export function leverSvg(c: Camera, phi: number): string {
  const [rx, rz] = leverPt(phi, ROLL_S, ROLL_T);
  let out = draw(c, cylinder([rx, 3.4, rz], TOWARD, ROLL_R, 6.8, { segs: 28, hint: UP }), { w: 0.6 });
  out += draw(c, prism(xz(BAR_Y), barPlan(phi), 0, BAR_Y * 2, { bevel: 1.1 }), { w: 0.9 });
  out += screw(c, front([rx, -BAR_Y - 0.02, rz]), 0, 0, 0, 1.45, false);
  const [fx, fz] = leverPt(phi, BAR_END - 2, 0);
  const dir: V3 = [-Math.cos(phi), 0, Math.sin(phi)];
  out += draw(
    c,
    lathe([fx, 0, fz], dir, [
      [0, 5.7],
      [0.8, 6.8, 1],
      [6.4, 6.8],
      [7.2, 6.1, 1],
      [9.4, 6.1],
    ], { segs: 32, hint: [0, 1, 0] }),
    { w: 0.8 },
  );
  return out;
}

/** The ball, drawn once at rest; the script moves it along the lever's arc. */
function knobSvg(c: Camera): string {
  const k = knobCentre(PHI0);
  const prof: [number, number, (0 | 1)?][] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI;
    prof.push([KNOB_R * (1 - Math.cos(a)), KNOB_R * Math.sin(a), i > 0 ? 1 : undefined]);
  }
  const ball = lathe([k[0], 0, k[2] - KNOB_R], UP, prof, { segs: 48 });
  // A soft window highlight, the way a turned and polished ball catches light.
  const hl = project(c, [k[0] - KNOB_R * 0.38, -KNOB_R * 0.5, k[2] + KNOB_R * 0.42]);
  return draw(c, ball, { w: 0.95 }) + `<ellipse cx="${f1(hl[0])}" cy="${f1(hl[1])}" rx="${f1(c.s * 2.6)}" ry="${f1(c.s * 1.7)}" fill="#ffffff" fill-opacity=".85" transform="rotate(-28 ${f1(hl[0])} ${f1(hl[1])})"/>`;
}

const SPRING_R = 9.4;
const WIRE = 1.45;
const TURNS = 5;

/** The return spring between the bushing and the cap: back and front halves of the coil. */
export function springD(c: Camera, gap: number): [string, string] {
  const z0 = BUSH_Z;
  const z1 = CAP_TOP_CLOSED - CAP_H + gap;
  const n = TURNS * 30;
  const tMax = TURNS * Math.PI * 2;
  const e = 1.1; // the end coils are closed and ground flat
  const back: V3[][] = [];
  const fore: V3[][] = [];
  let cur: V3[] = [];
  let curFront: boolean | null = null;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * tMax;
    const k = t < e ? 0 : t > tMax - e ? 1 : (t - e) / (tMax - 2 * e);
    const z = z0 + WIRE / 2 + (z1 - z0 - WIRE) * k;
    const a = t + 1.9;
    const p: V3 = [SPRING_R * Math.cos(a), SPRING_R * Math.sin(a), z];
    const facing = Math.cos(a) * c.v[0] + Math.sin(a) * c.v[1] > 0;
    if (curFront === null) curFront = facing;
    if (facing !== curFront) {
      cur.push(p);
      (curFront ? fore : back).push(cur);
      cur = [p];
      curFront = facing;
    } else cur.push(p);
  }
  (curFront ? fore : back).push(cur);
  const d = (segs: V3[][]) => segs.filter((s) => s.length > 1).map((s) => pathOf(c, s, false)).join('');
  return [d(back), d(fore)];
}

/** Screen offset of the die shadow on the sheet for 1 mm of gap. */
export function shadowPerMm(c: Camera): V2 {
  const l = c.l;
  return shift(c, [-l[0] / l[2], -l[1] / l[2], 0]);
}

/* ---- Seal marks -------------------------------------------------------------- */

/** Rings and radial ridges in the plane z at (cx, 0): the device on the dies and the seal they leave. */
function sealParts(c: Camera, cx: number, z: number): { rings: string[]; ticks: string; boss: string } {
  const f = top([cx, 0, z]);
  const ring = (r: number) => pathOf(c, ringPts(f, r, 0, 120));
  const segs: V3[][] = [];
  const count = 64;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    segs.push([at(f, 13.9 * Math.cos(a), 13.9 * Math.sin(a)), at(f, 17.0 * Math.cos(a), 17.0 * Math.sin(a))]);
  }
  // A rosette of eight petals in the centre field.
  const pet: V3[][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    pet.push([at(f, 3.4 * Math.cos(a), 3.4 * Math.sin(a)), at(f, 7.4 * Math.cos(a), 7.4 * Math.sin(a))]);
  }
  return {
    rings: [ring(SEAL_R), ring(13.1), ring(8.6)],
    ticks: segs.map((s) => pathOf(c, s, false)).join(''),
    boss: pathOf(c, ringPts(f, 2.4, 0, 28)) + '|' + pet.map((s) => pathOf(c, s, false)).join(''),
  };
}

/** The seal as raised relief on paper: each ridge with a lit edge and a shaded edge. */
function sealRelief(c: Camera, cx: number): string {
  const m = sealParts(c, cx, SHEET_Z + 0.02);
  const [bossD, petD] = m.boss.split('|') as [string, string];
  const f = top([cx, 0, SHEET_Z + 0.02]);
  const layer = (color: string, op: number, w: number, dx: number, dy: number) =>
    `<g transform="translate(${dx} ${dy})" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${m.rings[0]}" stroke-width="${f2(w * 1.25)}"/><path d="${m.rings[1]}" stroke-width="${f2(w)}"/><path d="${m.rings[2]}" stroke-width="${f2(w * 0.8)}"/>` +
    `<path d="${m.ticks}" stroke-width="${f2(w * 0.75)}"/><path d="${petD}" stroke-width="${f2(w * 0.9)}"/><path d="${bossD}" stroke-width="${f2(w * 0.8)}"/></g>`;
  return (
    flat(c, ringPts(f, SEAL_R + 0.9, 0, 120), LIT.lit[2], { opacity: 0.9 }) +
    layer(LIT.litLine, 0.32, 1.25, 0.55, 0.6) +
    layer('#ffffff', 1, 1.0, -0.45, -0.5) +
    layer(LIT.lit[0], 1, 0.75, 0, 0)
  );
}

/** The same device cut into the lower die's face. */
function dieFace(c: Camera, z: number): string {
  const m = sealParts(c, 0, z);
  const [bossD, petD] = m.boss.split('|') as [string, string];
  return (
    `<g fill="none" stroke="${LIT.litLine}" stroke-linecap="round" stroke-opacity=".75">` +
    `<path d="${m.rings[0]}" stroke-width=".7"/><path d="${m.rings[1]}" stroke-width=".55"/><path d="${m.rings[2]}" stroke-width=".5"/>` +
    `<path d="${m.ticks}" stroke-width=".45"/><path d="${petD}" stroke-width=".55"/><path d="${bossD}" stroke-width=".5"/></g>`
  );
}

/* ---- The sheet ------------------------------------------------------------------ */

/**
 * The report is drawn in two pieces split at the back face of the casting:
 * the far piece is painted before the frame, the near piece after it, so the
 * sheet passes through the throat without a seam showing.
 */
function sheetPiece(c: Camera, y0: number, y1: number, part: 'far' | 'near'): string {
  const x0 = SHEET_EDGE - SHEET_W;
  const x1 = SHEET_EDGE;
  const z = SHEET_Z;
  const quad: V3[] = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  let out = flat(c, quad, INK.paper, { stroke: INK.paper, w: 0.5 });
  // Printed lines of the report, in the plane of the page.
  const rules: V3[][] = [];
  const heads: V3[][] = [];
  const body = [
    [50, -64, -26, 'h'],
    [43, -64, 30],
    [37, -64, 34],
    [31, -64, 22],
    [25, -64, 31],
    [16, -64, -27],
    [10, -64, -25],
    [4, -64, -29],
    [-2, -64, -26],
    [-8, -64, -40],
    [-24, -64, -38, 'h'],
    [16, 25, 34],
    [10, 25, 31],
  ] as const;
  for (const r of body) {
    const [y, a, b] = r;
    if (y < y0 || y >= y1) continue;
    (r.length > 3 ? heads : rules).push([
      [a, y, z + 0.01],
      [b, y, z + 0.01],
    ]);
  }
  out += lines(c, rules, { color: '#b3b9c2', w: 0.6, cap: 'butt' });
  out += lines(c, heads, { color: '#6f7680', w: 1.15, cap: 'butt' });
  const edge: V3[] =
    part === 'far'
      ? [
          [x0, y0, z],
          [x0, y1, z],
          [x1, y1, z],
          [x1, y0, z],
        ]
      : [
          [x0, y1 + 0.8, z],
          [x0, y0, z],
          [x1, y0, z],
          [x1, y1 + 0.8, z],
        ];
  out += line(c, edge, { w: 0.75 });
  return out;
}

/* ---- The figure ------------------------------------------------------------------ */

export interface PressBuild {
  svg: string;
}

export function buildPress(n: number, plate: string): PressBuild {
  const c = camera();
  const S = new Scene();
  const id = (k: string) => `sp${n}-${k}`;
  const felt: Ink = { ...INK, ramp: ['#41464e', '#575c64', '#6e737b'], line: '#1d2129' };
  const gap0 = shift(c, [0, 0, GAP0]);
  const ramT = `translate(${f2(gap0[0])} ${f2(gap0[1])})`;
  const out0 = shift(c, [SHEET_OUT, 0, 0]);
  const sheetT = `translate(${f2(out0[0])} ${f2(out0[1])})`;

  /* ---- Desk shadow, felt pads, base ------------------------------------------ */
  const foot: V3[] = roundRect(-60, -30, 180, 74, 14).map(([x, y]) => [x, y, 0] as V3);
  S.add(0, `<path d="${pathOf(c, foot)}" fill="#1d2129" fill-opacity=".16" filter="url(#${id('halo')})"/>`);
  for (const [x, y] of [
    [-54, 26],
    [102, 26],
    [-54, -26],
    [102, -26],
  ] as [number, number][]) {
    S.add(1, draw(c, cylinder([x, y, 0], UP, 7, 3.2, { segs: 32 }), { ink: felt, w: 0.7 }));
  }
  S.add(2, draw(c, prism(xy, roundRect(-66, -38, 180, 76, 8), 3, 9, { bevel: 1.2, paint: 'tint' }), { w: 0.9 }));
  S.add(2.1, draw(c, prism(xy, roundRect(-61, -34, 170, 68, 6), 9, 13, { bevel: 1.5, paint: 'tint' }), { w: 0.8 }));
  // Countersunk screws that hold the press to a desk.
  S.add(2.2, screw(c, top([-55, -25, 13.02]), 0, 0, 0, 2.3, true, 0.4) + screw(c, top([-55, 25, 13.02]), 0, 0, 0, 2.3, true, -0.6));

  /* ---- Foot flange and the bolts behind the casting ------------------------- */
  S.add(3, draw(c, prism(xy, roundRect(-48, -31, 154, 62, 5), 13, FOOT, { bevel: 1.2 }), { w: 0.85 }));
  const bolt = (x: number, y: number) =>
    draw(c, cylinder([x, y, FOOT], UP, 4.6, 0.8, { segs: 28 }), { w: 0.6 }) + draw(c, hex([x, y, FOOT + 0.8], UP, 3.7, 3.2, [1, 0, 0], 0.25), { w: 0.65 });
  S.add(3.1, bolt(-42, 25) + bolt(100, 25));
  // Soft shadow of the casting on the flange, thrown to the right.
  const castShadow: V3[] = [
    [BACK - 6, -FY + 2, FOOT + 0.02],
    [BACK + 7, -FY + 6, FOOT + 0.02],
    [BACK + 7, FY + 6, FOOT + 0.02],
    [BACK - 6, FY + 2, FOOT + 0.02],
  ];
  S.add(3.2, `<path d="${pathOf(c, castShadow)}" fill="#1d2129" fill-opacity=".14" filter="url(#${id('soft')})"/>`);

  /* ---- The far piece of the sheet (behind the casting) --------------------- */
  S.add(4, `<g data-sheet transform="${sheetT}">${sheetPiece(c, FY, SHEET_Y1, 'far')}</g>`);

  /* ---- C-frame ---------------------------------------------------------------- */
  const frameSolid = prism(xz(FY), framePlan(), 0, FY * 2, { bevel: 2 });
  const frameSvg = draw(c, frameSolid, { w: 1.05 });
  S.add(5, frameSvg);
  // A non-convex solid strokes its whole silhouette on top, so the back edges
  // of the throat would show through the spine. Repaint the spine's front face
  // over them from a copy of the casting with no outline.
  const kc = c.mx[1];
  const silX = SPINE - kc * (FY - 2) + 0.7 / c.s; // just inside the spine's inner edge on screen
  const sp = (xs: number, z: number): V2 => project(c, [xs + kc * FY, -FY, z]);
  const spineClip: V2[] = [sp(silX, JAW - 8), sp(BACK - 3, JAW - 8), sp(BACK - 3, ARM0 + 6), sp(silX, ARM0 + 6)];
  S.add(5.1, `<clipPath id="${id('spine')}"><path d="${pathOf2(spineClip)}"/></clipPath><g clip-path="url(#${id('spine')})">${draw(c, frameSolid, { w: 1.05, noOutline: true })}</g>`);
  // The throat is in the arm's shade, deepest toward the spine.
  const xl = (y: number) => Math.min(SPINE - 10, silX - kc * y - 0.4);
  const shade: V3[] = [
    [-30, -FY + 2, JAW + 0.03],
    [xl(-FY + 2), -FY + 2, JAW + 0.03],
    [xl(FY), FY, JAW + 0.03],
    [-30, FY, JAW + 0.03],
  ];
  const g0 = project(c, [-12, 0, JAW]);
  const g1 = project(c, [SPINE - 10, 0, JAW]);
  S.add(
    5.2,
    `<linearGradient id="${id('throat')}" gradientUnits="userSpaceOnUse" x1="${f1(g0[0])}" y1="${f1(g0[1])}" x2="${f1(g1[0])}" y2="${f1(g1[1])}"><stop offset="0" stop-color="#1d2129" stop-opacity="0"/><stop offset="1" stop-color="#1d2129" stop-opacity=".1"/></linearGradient>` +
      flat(c, shade, `url(#${id('throat')})`),
  );

  /* ---- Throat parts: slot, lower die holder, lower die ---------------------- */
  const slot = roundRect(35, -2.2, 13.5, 4.4, 2.2).map(([x, y]) => [x, y, JAW + 0.02] as V3);
  S.add(6, flat(c, slot, INK.void));
  S.add(6.1, draw(c, cylinder([0, 0, JAW], UP, HOLD_R, HOLD_H, { bevel: 1 }), { w: 0.85 }));
  const sideScrew = (r: number, z: number) => {
    const a = Math.atan2(c.v[1], c.v[0]);
    const n3: V3 = [Math.cos(a), Math.sin(a), 0];
    const f: Frame = { o: [r * n3[0] + 0.03 * n3[0], r * n3[1] + 0.03 * n3[1], z], u: [-Math.sin(a), Math.cos(a), 0], w: [0, 0, 1], a: n3 };
    return screw(c, f, 0, 0, 0, 1.55, false);
  };
  S.add(6.2, sideScrew(HOLD_R, JAW + HOLD_H / 2));
  S.add(6.3, draw(c, cylinder([0, 0, JAW + HOLD_H], UP, DIE_R, DIE_H, { bevel: 0.6 }), { lit: true, ink: LIT, w: 0.85, inner: dieFace(c, JAW + HOLD_H + DIE_H + 0.02) }));

  /* ---- Near piece of the sheet, with the seal ------------------------------ */
  S.add(
    7,
    `<g data-sheet transform="${sheetT}">${sheetPiece(c, SHEET_Y0, FY, 'near')}<g data-seal>${sealRelief(c, 0)}</g></g>`,
  );

  /* ---- Shadow of the upper die, on the sheet or the lower die -------------- */
  const sh = shadowPerMm(c);
  const shOp = 0.05;
  const sheetQuad: V3[] = [
    [SHEET_EDGE - SHEET_W, SHEET_Y0, SHEET_Z],
    [SHEET_EDGE, SHEET_Y0, SHEET_Z],
    [SHEET_EDGE, SHEET_Y1, SHEET_Z],
    [SHEET_EDGE - SHEET_W, SHEET_Y1, SHEET_Z],
  ];
  S.add(
    7.5,
    `<clipPath id="${id('lands')}"><path d="${pathOf(c, ringPts(top([0, 0, SHEET_Z]), DIE_R - 0.3, 0, 64))}"/><path data-sheet transform="${sheetT}" d="${pathOf(c, sheetQuad)}"/></clipPath>` +
    `<g clip-path="url(#${id('lands')})"><g data-dshadow transform="translate(${f2(sh[0] * GAP0)} ${f2(sh[1] * GAP0)})" opacity="${shOp}"><path d="${pathOf(c, ringPts(top([0, 0, SHEET_Z + 0.03]), DIE_R + 0.6, 0, 64))}" fill="#1d2129" filter="url(#${id('soft-s')})"/></g></g>`,
  );

  /* ---- Sheet stop: fence, foot and thumb screw ------------------------------- */
  S.add(8, draw(c, box(40, -7, JAW, 47, 7, JAW + 2, { bevel: 0.5 }), { w: 0.65 }));
  S.add(8.1, draw(c, box(40, -13, JAW, 42.4, 13, JAW + 18, { bevel: 0.5 }), { w: 0.75 }));
  S.add(
    8.2,
    draw(c, lathe([44.6, 0, JAW + 2], UP, [[0, 2.9], [0.5, 3.3, 1], [4.4, 3.3], [5.2, 2.6, 1], [5.6, 0]], { segs: 32 }), {
      w: 0.6,
      inner: knurl(c, [44.6, 0, JAW + 2], UP, 3.3, 0.7, 4.2, 22, { hint: [1, 0, 0] }),
    }),
  );

  /* ---- Ram, upper die holder and upper die (they move together) -------------- */
  let ram = draw(c, cylinder([0, 0, SHEET_Z + DIE_H + HOLD_H], UP, RAM_R, ARM1 - (SHEET_Z + DIE_H + HOLD_H), { segs: 40 }), { w: 0.7 });
  ram = draw(c, cylinder([0, 0, SHEET_Z], UP, DIE_R, DIE_H, { bevel: 0.5 }), { lit: true, ink: LIT, w: 0.85 }) + draw(c, cylinder([0, 0, SHEET_Z + DIE_H], UP, HOLD_R, HOLD_H, { bevel: 1 }), { w: 0.85 }) + sideScrew(HOLD_R, SHEET_Z + DIE_H + HOLD_H / 2) + ram;
  S.add(9, `<g data-ram transform="${ramT}">${ram}</g>`);

  /* ---- The upper arm again, over the ram where it passes into the casting --- */
  const a0 = project(c, [-34, -FY, ARM0]);
  const a1 = project(c, [SPINE, -FY, ARM0]);
  const armClip: V2[] = [a0, a1, [a1[0], a1[1] - 400], [a0[0], a0[1] - 400]];
  S.add(10, `<clipPath id="${id('arm')}"><path d="${pathOf2(armClip)}"/></clipPath><g clip-path="url(#${id('arm')})">${frameSvg}</g>`);

  /* ---- Bolts in front of the casting ------------------------------------------ */
  S.add(11, bolt(-42, -25) + bolt(100, -25));

  /* ---- Throat-depth scale on the jaw, zero at the die axis ------------------ */
  const yF = -FY;
  S.add(12, draw(c, prism(xz(yF), roundRect(-34, 25.4, 72, 7, 0.8, 3), 0, 0.6, { bevel: 0.2 }), { w: 0.6 }));
  const ticks: V3[][] = [];
  const majors: V3[][] = [];
  for (let x = -30; x <= 34; x += 2) {
    const major = x % 10 === 0;
    const len = major ? 3.4 : x % 5 === 0 ? 2.4 : 1.5;
    (major ? majors : ticks).push([
      [x, yF - 0.62, 32.4],
      [x, yF - 0.62, 32.4 - len],
    ]);
  }
  S.add(12.1, lines(c, ticks, { w: 0.45, cap: 'butt' }) + lines(c, majors, { w: 0.7, cap: 'butt' }));
  S.add(12.2, screw(c, front([-31.9, yF - 0.62, 28.2]), 0, 0, 0, 1.05, false) + screw(c, front([35.9, yF - 0.62, 28.2]), 0, 0, 0, 1.05, false));
  // The die axis, marked where the scale reads zero.
  S.add(12.3, flat(c, [[-1.3, yF - 0.63, 25.4], [1.3, yF - 0.63, 25.4], [0, yF - 0.63, 27.6]], INK.line));

  /* ---- Maker's plate on the upper arm ------------------------------------------ */
  S.add(13, draw(c, prism(xz(yF), roundRect(28, 81.5, 58, 11, 1.4, 3), 0, 0.8, { bevel: 0.3 }), { w: 0.7 }));
  S.add(13.1, screw(c, front([31.6, yF - 0.82, 87]), 0, 0, 0, 1.2, true, 0.5) + screw(c, front([82.4, yF - 0.82, 87]), 0, 0, 0, 1.2, true, -0.8));
  S.add(
    13.2,
    planeText(c, [57, yF - 0.84, 85.1], [1, 0, 0], [0, 0, -1], plate.toUpperCase(), {
      size: 3.9,
      anchor: 'middle',
      family: 'cond',
      weight: 650,
      tracking: 0.3,
      color: '#3a3f48',
    }),
  );

  /* ---- Guide boss and bushing ---------------------------------------------------- */
  S.add(14, draw(c, prism(xy, roundRect(-17, -19, 34, 38, 3, 3), ARM1, FLANGE_Z, { bevel: 0.8 }), { w: 0.75 }));
  for (const [x, y, a] of [
    [-13.4, 15.2, 0.3],
    [13.4, 15.2, -0.5],
    [-13.4, -15.2, 0.9],
    [13.4, -15.2, -1.1],
  ] as [number, number, number][]) {
    S.add(y > 0 ? 14.05 : 14.3, screw(c, top([x, y, FLANGE_Z + 0.02]), 0, 0, 0, 1.6, true, a));
  }
  S.add(14.1, draw(c, cylinder([0, 0, FLANGE_Z], UP, 14, BOSS_Z - FLANGE_Z, { bevel: 1.1 }), { w: 0.85 }));
  S.add(14.2, draw(c, cylinder([0, 0, BOSS_Z], UP, 10.8, BUSH_Z - BOSS_Z, { bevel: 0.4, paint: 'tint' }), { w: 0.65 }));
  // Oil hole in the boss top.
  S.add(14.25, flat(c, ringPts(top([-9.6, -8.2, BOSS_Z + 0.02]), 1.1, 0, 14), INK.void));

  /* ---- Spring, ram top and cap (moving) ------------------------------------------ */
  const [sb, sf] = springD(c, GAP0);
  const wo = f2(c.s * WIRE + 0.9);
  const wi = f2(Math.max(0.6, c.s * WIRE - 0.55));
  S.add(15, `<g data-spring="back" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${sb}" stroke="${INK.line}" stroke-width="${wo}"/><path d="${sb}" stroke="#a9afb8" stroke-width="${wi}"/></g>`);
  const ringAt = (r: number, z: number) => ringPts(top([0, 0, z]), r, 0, 48).map((p) => project(c, p));
  const ramClip = hull2([...ringAt(RAM_R + 0.05, BUSH_Z), ...ringAt(RAM_R + 0.05, BUSH_Z + 80)]);
  const ramTop = draw(c, cylinder([0, 0, ARM1], UP, RAM_R, CAP_TOP_CLOSED - CAP_H - ARM1, { segs: 40 }), { w: 0.75 });
  S.add(15.1, `<clipPath id="${id('ram')}"><path d="${pathOf2(ramClip)}"/></clipPath><g clip-path="url(#${id('ram')})"><g data-ram transform="${ramT}">${ramTop}</g></g>`);
  S.add(15.2, `<g data-spring="front" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${sf}" stroke="${INK.line}" stroke-width="${wo}"/><path d="${sf}" stroke="#eef0f3" stroke-width="${wi}"/></g>`);
  const capPlan = circlePlan(0, 0, CAP_R, 48);
  const cap =
    draw(c, prism(top([0, 0, 0]), capPlan, CAP_TOP_CLOSED - CAP_H, CAP_TOP_CLOSED, { bevel: 0.9, bottomBevel: 0.5, smoothSides: true }), { w: 0.85 }) +
    draw(c, cylinder([0, 0, CAP_TOP_CLOSED], UP, 5.2, 0.5, { segs: 32, paint: 'tint' }), { w: 0.5 });
  S.add(15.3, `<g data-ram transform="${ramT}">${cap}</g>`);

  /* ---- Lever stop screw ---------------------------------------------------------- */
  // Its top touches the lever's tail at rest, which is what sets the rest angle.
  const stopX = 50.5;
  const tailZ = barUnderside(PHI0, stopX);
  S.add(16, draw(c, cylinder([stopX, 0, ARM1], UP, 4.6, 2.4, { bevel: 0.6, segs: 32 }), { w: 0.65 }));
  S.add(16.1, draw(c, lathe([stopX, 0, ARM1 + 2.4], UP, [[0, 2.3], [tailZ - ARM1 - 3.6, 2.3], [tailZ - ARM1 - 2.9, 1.9, 1], [tailZ - ARM1 - 2.4, 0]], { segs: 24 }), { w: 0.6 }));
  S.add(16.2, draw(c, hex([stopX, 0, ARM1 + 5], UP, 4.1, 3.2, [1, 0, 0], 0.1), { w: 0.65 }));

  /* ---- Lugs, lever, pivot ---------------------------------------------------------- */
  S.add(17, draw(c, prism(xy, roundRect(19.5, -19, 25, 38, 2.5, 3), ARM1, ARM1 + 3, { bevel: 0.8 }), { w: 0.75 }));
  S.add(17.05, screw(c, top([23, 16.4, ARM1 + 3.02]), 0, 0, 0, 1.5, true, 0.2) + screw(c, top([41, 16.4, ARM1 + 3.02]), 0, 0, 0, 1.5, true, 1.1));
  const lugPlan = hull2([
    [21.5, ARM1 + 3],
    [42.5, ARM1 + 3],
    ...circlePlan(PIVOT.x, PIVOT.z, 9.5, 40),
  ]);
  S.add(17.1, draw(c, prism(xz(LUG_Y1), lugPlan, 0, LUG_Y1 - LUG_Y0, { bevel: 0.8 }), { w: 0.8 }));
  S.add(18, `<g data-lever>${leverSvg(c, PHI0)}</g>`);
  S.add(19, draw(c, prism(xz(-LUG_Y0), lugPlan, 0, LUG_Y1 - LUG_Y0, { bevel: 0.8 }), { w: 0.85 }));
  S.add(19.05, screw(c, top([23, -16.4, ARM1 + 3.02]), 0, 0, 0, 1.5, true, -0.4) + screw(c, top([41, -16.4, ARM1 + 3.02]), 0, 0, 0, 1.5, true, 0.7));
  const py = -LUG_Y1;
  S.add(19.1, draw(c, cylinder([PIVOT.x, py, PIVOT.z], TOWARD, 6.6, 1.1, { bevel: 0.3, hint: UP }), { w: 0.65 }));
  S.add(19.2, draw(c, hex([PIVOT.x, py - 1.1, PIVOT.z], TOWARD, 5.3, 3.6, UP), { w: 0.8 }));
  S.add(19.3, draw(c, cylinder([PIVOT.x, py - 4.7, PIVOT.z], TOWARD, 3.1, 1.3, { bevel: 0.6, hint: UP }), { w: 0.6 }));

  /* ---- Ball knob --------------------------------------------------------------------- */
  S.add(20, `<g data-knob>${knobSvg(c)}</g>`);

  const defs =
    `<defs><filter id="${id('halo')}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="${f1(c.s * 4.5)}"/></filter>` +
    `<filter id="${id('soft')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f1(c.s * 2.2)}"/></filter>` +
    `<filter id="${id('soft-s')}" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="${f1(c.s * 1.2)}"/></filter></defs>`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
  };
}

/** Height of the lever bar's lower edge above x, for a lever angle. */
function barUnderside(phi: number, x: number): number {
  const pl = barPlan(phi);
  let best = Infinity;
  for (let i = 0; i < pl.length; i++) {
    const a = pl[i]!;
    const b = pl[(i + 1) % pl.length]!;
    if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue;
    const t = (x - a[0]) / (b[0] - a[0]);
    best = Math.min(best, a[1] + (b[1] - a[1]) * t);
  }
  return best;
}
