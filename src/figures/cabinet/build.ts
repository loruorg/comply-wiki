/**
 * Fig. 1, the card file. A four-drawer catalogue cabinet on a turned-leg
 * stand: one drawer per tab of the handbook, one card per framework, every
 * card cut to the same die. Pulling a drawer shows what is filed behind that
 * tab; lifting a card picks a framework, and the card's page is one click on.
 *
 * Camera: trimetric, from the front left and above, so an open drawer reads
 * down into its cards and the cabinet's left side carries the depth.
 */
import {
  type Camera,
  type V2,
  type V3,
  INK,
  SECTION_LIT,
  Scene,
  axo,
  box,
  cylinder,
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
  pathOf,
  pathOf2,
  planeText,
  prism,
  project,
  ringPts,
  roundRect,
  setDetail,
  shift,
} from '../kit/geo';
import type { SectionKey } from '@/data/types';

export const W = 720;
export const H = 600;

/* ---- Dimensions (mm) --------------------------------------------------- */
const SIDE = 14;
const STILE = 12;
const RAIL = 12;
const OPEN_W = 149;
const OPEN_H = 93;
const CW = 2 * SIDE + 2 * OPEN_W + STILE; // 338
const CD = 310;
const ZS = 118; // stand height: underside of the cabinet
const ZB = ZS + 12; // top of the base board
const ZT = ZB + RAIL + 2 * OPEN_H + RAIL + RAIL; // underside of the top panel
const FRAME_D = 20;
export const PULL = 216;
export const LIFT = 50;
const CARD_W = 127;
const CARD_H = 76;
const CARD_T = 1.2;
const PITCH = 22;
const FRONT_T = 18;
const BOARD = 8;
const WALL = 6;
const DRAWER_L = 270;

export interface CardSpec {
  slug: string;
  designation: string;
  code: string;
  items: number;
}

export interface DrawerSpec {
  section: SectionKey;
  label: string;
  code: string;
  cards: CardSpec[];
}

const col = (i: number) => i % 2;
const row = (i: number) => (i < 2 ? 0 : 1); // 0 is the top row
const ox0 = (i: number) => SIDE + col(i) * (OPEN_W + STILE);
const ox1 = (i: number) => ox0(i) + OPEN_W;
const oz0 = (i: number) => (row(i) === 0 ? ZB + RAIL + OPEN_H + RAIL : ZB + RAIL);
const oz1 = (i: number) => oz0(i) + OPEN_H;
const liftTop = (i: number) => oz0(i) + BOARD + CARD_H + LIFT + 16;

export function camera(): Camera {
  const base = axo(-25, 26);
  const pts: V3[] = [
    [-8, -8, ZT + 16],
    [CW + 8, -8, ZT + 16],
    [CW + 8, CD + 4, ZT + 16],
    [-8, CD + 4, ZT + 16],
    [8, 8, 0],
    [CW - 8, 8, 0],
    [CW - 8, CD - 8, 0],
  ];
  for (let i = 0; i < 4; i++) {
    pts.push([ox0(i), -PULL - 24, oz0(i)], [ox1(i), -PULL - 24, oz0(i)], [ox0(i), -PULL + 60, liftTop(i)], [ox1(i), -PULL + 60, liftTop(i)]);
  }
  return fit(base, pts, W, H, [34, 20, 16, 20]);
}

/* ---- Live clip ------------------------------------------------------------ */

/**
 * The part of a drawer that can be seen is the part outside the cabinet,
 * plus whatever shows through its own opening. In screen space that is the
 * hull of the opening box swept out to the drawer front (A), and, once the
 * drawer is well out, the air above it where a lifted card rises (B), kept
 * clear of the face so nothing inside the cabinet can show through the rail.
 */
export interface ClipBase {
  /** Opening box corners at y = 0.6, low and high, screen. */
  a: V2[];
  /** Corners of the lift region at y = 0, screen. */
  b: V2[];
}

export function clipBase(c: Camera, i: number): ClipBase {
  const m = 0.8;
  return {
    a: [
      project(c, [ox0(i) - m, 0.6, oz0(i) - m]),
      project(c, [ox1(i) + m, 0.6, oz0(i) - m]),
      project(c, [ox1(i) + m, 0.6, oz1(i) + m]),
      project(c, [ox0(i) - m, 0.6, oz1(i) + m]),
    ],
    b: [
      project(c, [ox0(i) - m, 0, oz1(i) - 3]),
      project(c, [ox1(i) + m, 0, oz1(i) - 3]),
      project(c, [ox1(i) + m, 0, liftTop(i)]),
      project(c, [ox0(i) - m, 0, liftTop(i)]),
    ],
  };
}

/** Shared by the build and the page script, so both draw the same clip. */
export function clipPath(base: ClipBase, perMm: V2, pull: number): string {
  const at = (pts: V2[], y: number) => pts.map(([x, z]) => [x + perMm[0] * y, z + perMm[1] * y] as V2);
  // perMm is the screen shift for 1 mm toward the viewer (y decreasing).
  let d = pathOf2(hull2([...base.a, ...at(base.a, pull + 22)]));
  const near = pull + 22;
  const far = Math.max(60, pull - 200);
  if (near > far + 1) d += pathOf2(hull2([...at(base.b, far), ...at(base.b, near)]));
  return d;
}

/* ---- Parts --------------------------------------------------------------- */

function turnedLeg(c: Camera, x: number, y: number): string {
  // Turned from the floor up: a foot, a long taper, a collar, then the square
  // block the aprons are tenoned into.
  const leg = lathe(
    [x, y, 0],
    [0, 0, 1],
    [
      [0, 10],
      [4, 11.2, 1],
      [7, 9.6, 1],
      [12, 8.2, 1],
      [56, 9.8, 1],
      [80, 11.6, 1],
      [84, 12.8, 1],
      [88, 12.8],
      [88, 10.6],
      [92, 10.6],
      [92, 0],
    ],
    { paint: 'tint' },
  );
  const blk = box(x - 14, y - 14, 92, x + 14, y + 14, ZS, { bevel: 0.8, paint: 'tint' });
  return draw(c, leg, { w: 0.8 }) + draw(c, blk, { w: 0.8 });
}

function screwHead(c: Camera, o: V3, axis: V3, r: number, slot = 0.5): string {
  const f = frameAlong(o, axis, [0, 0, 1]);
  const p = (k: number): V3 => [
    o[0] + k * r * 0.75 * (f.u[0] * Math.cos(slot) + f.w[0] * Math.sin(slot)),
    o[1] + k * r * 0.75 * (f.u[1] * Math.cos(slot) + f.w[1] * Math.sin(slot)),
    o[2] + k * r * 0.75 * (f.u[2] * Math.cos(slot) + f.w[2] * Math.sin(slot)),
  ];
  return flat(c, ringPts(f, r, 0, 16), INK.ramp[1], { stroke: INK.line, w: 0.45 }) + line(c, [p(1), p(-1)], { w: 0.45 });
}

const STEP: Record<SectionKey, number> = { attest: 0, privacy: 1, sector: 2, framework: 3 };

/* ---- Drawer ---------------------------------------------------------------- */

interface DrawerOut {
  svg: string;
  front: V2[];
  /** Per card: screen polygon of the face at rest, drawer closed. */
  cards: V2[][];
}

function drawer(c: Camera, i: number, spec: DrawerSpec, open: boolean, liftIdx: number): DrawerOut {
  const S = new Scene();
  const lit = { ...INK, ...SECTION_LIT[spec.section]! };
  const sec = SECTION_LIT[spec.section]!.litLine;
  const x0 = ox0(i) + 1;
  const x1 = ox1(i) - 1;
  const cx = (x0 + x1) / 2;
  const zb = oz0(i) + 0.5;
  const zTopFront = oz1(i) - 0.5;
  // Built closed: front face flush with the frame at y = 0.
  const yF = 0;
  const yB = yF + DRAWER_L;

  /* Box: back wall, bottom, far wall. */
  S.add(0, draw(c, box(x0 + 2, yB - WALL, zb, x1 - 2, yB, zb + 44, { paint: 'tint' }), { w: 0.7 }));
  S.add(1, draw(c, box(x0 + 2, yF + FRONT_T, zb, x1 - 2, yB, zb + BOARD, { paint: 'tint' }), { w: 0.7 }));
  S.add(2, draw(c, box(x1 - 2 - WALL, yF + FRONT_T, zb, x1 - 2, yB, zb + 46, { bevel: 0.6, paint: 'tint' }), { w: 0.7 }));

  const rodZ = zb + BOARD + 9;
  S.add(3, draw(c, cylinder([cx, yF + FRONT_T, rodZ], [0, 1, 0], 2.6, DRAWER_L - FRONT_T - WALL, { segs: 20, paint: 'tint' }), { w: 0.6 }));

  const n = spec.cards.length;
  const yCard = (k: number) => yF + FRONT_T + 14 + k * PITCH; // k = 0 is the divider

  // Follower block: a wedge that holds the cards upright, clamped on the rod.
  const yFol = yCard(n) + 14;
  const wedge = prism(
    { o: [x0 + 10, 0, 0], u: [0, 1, 0], w: [0, 0, 1], a: [1, 0, 0] },
    [
      [yFol, zb + BOARD],
      [yFol + 26, zb + BOARD],
      [yFol + 26, zb + BOARD + 9],
      [yFol + 7, zb + BOARD + 46],
      [yFol, zb + BOARD + 46],
    ],
    0,
    x1 - x0 - 20,
    { paint: 'tint' },
  );
  S.add(4, draw(c, wedge, { w: 0.75 }));
  S.add(4.1, draw(c, cylinder([cx, yFol - 3.5, rodZ], [0, 1, 0], 5.4, 3.5, { segs: 24 }), { w: 0.6 }));
  S.add(4.2, screwHead(c, [cx, yFol - 3.55, rodZ], [0, -1, 0], 2.2, 0.9));

  // Cards, back to front.
  const cards: V2[][] = [];
  const cx0 = ox0(i) + 11;
  const z0 = zb + BOARD;
  for (let k = n; k >= 0; k--) {
    const y = yCard(k);
    const isDivider = k === 0;
    const card = isDivider ? undefined : spec.cards[k - 1];
    const lifted = open && !isDivider && k - 1 === liftIdx;
    const t0 = 6 + STEP[spec.section] * 29;
    const plan: [number, number][] = isDivider
      ? [
          [0, 0],
          [CARD_W, 0],
          [CARD_W, CARD_H],
          [t0 + 36, CARD_H],
          [t0 + 34, CARD_H + 11],
          [t0 + 2, CARD_H + 11],
          [t0, CARD_H],
          [0, CARD_H],
        ]
      : roundRect(0, 0, CARD_W, CARD_H, 2.4, 3);
    const solid = prism({ o: [cx0, y, z0], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] }, plan, 0, CARD_T, { paint: 'paper' });
    let g = draw(c, solid, { w: lifted ? 0.9 : 0.6, lit: lifted, ink: lifted ? lit : INK });
    const face = (u: number, v: number): V3 => [cx0 + u, y - CARD_T - 0.05, z0 + v];
    if (isDivider) {
      g += flat(c, [face(t0 + 0.6, CARD_H - 1.5), face(t0 + 35.4, CARD_H - 1.5), face(t0 + 33.6, CARD_H + 10.4), face(t0 + 2.4, CARD_H + 10.4)], sec);
      g += planeText(c, face(t0 + 18, CARD_H + 2.6), [1, 0, 0], [0, 0, -1], spec.code, { size: 6.4, anchor: 'middle', family: 'mono', weight: 700, color: '#ffffff' });
      g += line(c, [face(9, CARD_H - 12), face(CARD_W - 9, CARD_H - 12)], { w: 0.45, color: INK.faint });
      g += planeText(c, face(9, CARD_H - 9.4), [1, 0, 0], [0, 0, -1], spec.label.toUpperCase(), { size: 4.4, family: 'sans', weight: 650, color: sec, tracking: 0.4 });
    } else if (card) {
      g += planeText(c, face(7, CARD_H - 11.5), [1, 0, 0], [0, 0, -1], card.designation, { size: 8.8, family: 'mono', weight: 700, color: INK.line });
      g += planeText(c, face(CARD_W - 7, CARD_H - 11.2), [1, 0, 0], [0, 0, -1], card.code, { size: 5.6, anchor: 'end', family: 'mono', weight: 600, color: '#595c63' });
      g += line(c, [face(0.8, CARD_H - 16), face(CARD_W - 0.8, CARD_H - 16)], { w: 0.65, color: lifted ? sec : '#b45b64', opacity: lifted ? 1 : 0.8, cap: 'butt' });
      const rules: V3[][] = [];
      for (let r = 0; r < 4; r++) rules.push([face(7, CARD_H - 26 - r * 9), face(CARD_W - 7 - r * 15, CARD_H - 26 - r * 9)]);
      g += lines(c, rules, { w: 0.42, color: INK.faint, opacity: 0.85 });
      g += planeText(c, face(7, 13), [1, 0, 0], [0, 0, -1], `${card.items} ITEMS`, { size: 4.6, family: 'mono', weight: 600, color: '#595c63' });
      g += flat(c, ringPts({ o: face(CARD_W / 2, 9), u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] }, 3.2, 0, 18), '#c6cbd2', { stroke: INK.faint, w: 0.45 });
    }
    const lv = shift(c, [0, 0, LIFT]);
    S.add(10 + (n - k), `<g data-card="${isDivider ? 'd' : k - 1}"${lifted ? ` transform="translate(${f2(lv[0])} ${f2(lv[1])})"` : ''}>${g}</g>`);
    if (!isDivider) {
      cards[k - 1] = [
        project(c, [cx0, y - CARD_T, z0]),
        project(c, [cx0 + CARD_W, y - CARD_T, z0]),
        project(c, [cx0 + CARD_W, y - CARD_T, z0 + CARD_H]),
        project(c, [cx0, y - CARD_T, z0 + CARD_H]),
      ];
    }
  }

  /* Near wall, with finger joints at the front. */
  S.add(30, draw(c, box(x0 + 2, yF + FRONT_T, zb, x0 + 2 + WALL, yB, zb + 46, { bevel: 0.6, paint: 'tint' }), { w: 0.75 }));
  const joints: V3[][] = [];
  for (let k = 1; k < 4; k++) joints.push([[x0 + 1.95, yF + FRONT_T, zb + k * 11.5], [x0 + 1.95, yF + FRONT_T + 8, zb + k * 11.5]]);
  joints.push([[x0 + 1.95, yF + FRONT_T + 8, zb + 0.5], [x0 + 1.95, yF + FRONT_T + 8, zb + 45.5]]);
  S.add(30.1, lines(c, joints, { w: 0.45, color: INK.faint }));

  /* Front panel with a raised field. */
  const panel = prism({ o: [0, yF + FRONT_T, 0], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] }, [[x0, zb], [x1, zb], [x1, zTopFront], [x0, zTopFront]], 0, FRONT_T, { bevel: 1.8, paint: 'tint' });
  S.add(40, draw(c, panel, { w: 0.85 }));
  const fz0 = zb + 6.5;
  const fz1 = zTopFront - 6.5;
  S.add(40.1, flat(c, [[x0 + 6.5, yF - 0.02, fz0], [x1 - 6.5, yF - 0.02, fz0], [x1 - 6.5, yF - 0.02, fz1], [x0 + 6.5, yF - 0.02, fz1]], 'none', { stroke: INK.faint, w: 0.5 }));

  // Label holder: a pressed brass frame with a card behind its window.
  const lz = zTopFront - 31;
  S.add(41, draw(c, prism({ o: [0, yF, 0], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] }, roundRect(cx - 30, lz, 60, 22, 2.2, 3), 0, 1.6, { bevel: 0.5 }), { w: 0.7 }));
  const win = (u0: number, v0: number, u1: number, v1: number): V3[] => [
    [u0, yF - 1.62, v0],
    [u1, yF - 1.62, v0],
    [u1, yF - 1.62, v1],
    [u0, yF - 1.62, v1],
  ];
  S.add(41.1, flat(c, win(cx - 26, lz + 3.5, cx + 26, lz + 18.5), '#ffffff', { stroke: INK.line, w: 0.5 }));
  S.add(41.2, flat(c, win(cx - 26, lz + 3.5, cx - 20, lz + 18.5), sec));
  S.add(
    41.3,
    planeText(c, [cx - 16.5, yF - 1.64, lz + 8.4], [1, 0, 0], [0, 0, -1], spec.code, { size: 7.4, family: 'mono', weight: 700, color: INK.line }) +
      line(c, [[cx + 6, yF - 1.64, lz + 13.8], [cx + 22, yF - 1.64, lz + 13.8]], { w: 0.45, color: INK.faint }) +
      line(c, [[cx + 6, yF - 1.64, lz + 9.8], [cx + 18, yF - 1.64, lz + 9.8]], { w: 0.45, color: INK.faint }),
  );
  for (const dx of [-28.1, 28.1]) S.add(41.4, flat(c, ringPts({ o: [cx + dx, yF - 1.64, lz + 11], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] }, 0.95, 0, 10), INK.ramp[0], { stroke: INK.line, w: 0.35 }));

  // Bar pull on two posts with rosettes.
  const pz = lz - 16;
  for (const dx of [-24, 24]) {
    S.add(42, draw(c, cylinder([cx + dx, yF, pz], [0, -1, 0], 5.2, 1.4, { segs: 28, bevel: 0.4 }), { w: 0.6 }));
    S.add(42.1, draw(c, cylinder([cx + dx, yF - 1.4, pz], [0, -1, 0], 2.5, 10.8, { segs: 20 }), { w: 0.6 }));
  }
  S.add(43, draw(c, cylinder([cx - 30, yF - 12, pz], [1, 0, 0], 3.4, 60, { segs: 24, bevel: 0.6 }), { w: 0.8 }));

  // Rod knob, knurled, at the foot of the front.
  S.add(44, draw(c, cylinder([cx, yF, rodZ], [0, -1, 0], 6.4, 1.6, { segs: 28, bevel: 0.4 }), { w: 0.6 }));
  S.add(
    44.1,
    draw(c, lathe([cx, yF - 1.6, rodZ], [0, -1, 0], [[0, 4.4], [0.6, 5.2, 1], [6, 5.2], [6.8, 4.2, 1], [7.1, 0]]), {
      w: 0.75,
      inner: knurl(c, [cx, yF - 1.6, rodZ], [0, -1, 0], 5.2, 0.8, 6, 30, { hint: [0, 0, 1] }),
    }),
  );

  return {
    svg: S.svg(),
    front: [project(c, [x0, yF, zb]), project(c, [x1, yF, zb]), project(c, [x1, yF, zTopFront]), project(c, [x0, yF, zTopFront])],
    cards,
  };
}

/* ---- The whole figure ------------------------------------------------- */

export interface CabinetLive {
  /** Screen shift for 1 mm of pull (toward the viewer). */
  pull: V2;
  /** Screen shift for 1 mm of lift. */
  lift: V2;
  drawers: { front: V2[]; cards: V2[][]; clip: ClipBase }[];
}

/** Painter's order for the drawers: closed first, then open ones, lower row first, right column first. */
export function drawerOrder(openness: number[]): number[] {
  return [0, 1, 2, 3].sort((a, b) => {
    const oa = openness[a]! > 0.5 ? 1 : 0;
    const ob = openness[b]! > 0.5 ? 1 : 0;
    if (oa !== ob) return oa - ob;
    if (row(a) !== row(b)) return row(b) - row(a);
    return col(b) - col(a);
  });
}

export function buildCabinet(specs: DrawerSpec[], openIdx: number, liftIdx: number): { svg: string; live: CabinetLive } {
  const c = camera();
  setDetail(c.s);
  const S = new Scene();
  const perMm = shift(c, [0, -1, 0]);

  /* Floor shadow under the stand. */
  const foot: V3[] = [
    [-24, -14, 0],
    [CW + 24, -14, 0],
    [CW + 34, CD + 26, 0],
    [-14, CD + 26, 0],
  ];
  S.add(0, `<path d="${pathOf(c, foot)}" fill="#1d2129" fill-opacity=".14" filter="url(#cf-halo)"/>`);

  /* Stand: back legs, stretchers, aprons, front legs. */
  S.add(1, turnedLeg(c, CW - 28, CD - 28));
  S.add(1.1, turnedLeg(c, 28, CD - 28));
  S.add(2, draw(c, box(24, 28, 28, 32, CD - 28, 38, { bevel: 0.6, paint: 'tint' }), { w: 0.7 }));
  S.add(2, draw(c, box(CW - 32, 28, 28, CW - 24, CD - 28, 38, { bevel: 0.6, paint: 'tint' }), { w: 0.7 }));
  S.add(2.1, draw(c, box(32, CD / 2 - 5, 30, CW - 32, CD / 2 + 5, 38, { bevel: 0.6, paint: 'tint' }), { w: 0.7 }));
  S.add(3, turnedLeg(c, CW - 28, 28));
  S.add(4, draw(c, box(15, 20, 92, 21, CD - 20, ZS, { bevel: 0.5, paint: 'tint' }), { w: 0.75 }));
  S.add(4.1, draw(c, box(15, 15, 92, CW - 15, 21, ZS, { bevel: 0.6, paint: 'tint' }), { w: 0.8 }));
  S.add(4.2, line(c, [[42, 14.95, 98], [CW - 42, 14.95, 98]], { w: 0.5, color: INK.faint }));
  S.add(5, turnedLeg(c, 28, 28));

  /* Carcass: base board, left side with a recessed field, face frame, top. */
  S.add(6, draw(c, box(0, 0, ZS, CW, CD, ZB, { bevel: 1.2, paint: 'tint' }), { w: 0.85 }));
  S.add(6.1, draw(c, box(0, 0, ZB, SIDE, CD, ZT, { paint: 'tint' }), { w: 0.85 }));
  const sx = -0.05;
  const field = (inset: number): V3[] => [
    [sx, 28 + inset, ZB + 16 + inset],
    [sx, CD - 28 - inset, ZB + 16 + inset],
    [sx, CD - 28 - inset, ZT - 16 - inset],
    [sx, 28 + inset, ZT - 16 - inset],
  ];
  S.add(6.2, flat(c, field(0), '#e4e7eb', { stroke: INK.line, w: 0.55 }));
  S.add(6.3, flat(c, field(6), '#eceef1', { stroke: INK.faint, w: 0.5 }));
  S.add(6.4, lines(c, [0, 1, 2, 3].map((k) => [field(0)[k]!, field(6)[k]!]), { w: 0.45, color: INK.faint }));

  for (let i = 0; i < 4; i++) {
    const a = ox0(i);
    const b = ox1(i);
    const z0 = oz0(i);
    const z1 = oz1(i);
    S.add(7, flat(c, [[a, FRAME_D, z0], [b, FRAME_D, z0], [b, FRAME_D, z1], [a, FRAME_D, z1]], '#3a3f48'));
    S.add(7.1, flat(c, [[b, 0, z0], [b, FRAME_D, z0], [b, FRAME_D, z1], [b, 0, z1]], '#8b919b'));
    S.add(7.1, flat(c, [[a, 0, z0], [b, 0, z0], [b, FRAME_D, z0], [a, FRAME_D, z0]], '#a9aeb6'));
  }
  // Rails run the full width; stiles sit between them, so the joints show.
  S.add(8, draw(c, box(SIDE, 0, ZB, CW - SIDE, FRAME_D, ZB + RAIL, { paint: 'tint' }), { w: 0.75 }));
  S.add(8, draw(c, box(SIDE, 0, oz1(2), CW - SIDE, FRAME_D, oz0(0), { paint: 'tint' }), { w: 0.75 }));
  S.add(8, draw(c, box(SIDE, 0, oz1(0), CW - SIDE, FRAME_D, ZT, { paint: 'tint' }), { w: 0.75 }));
  for (const zr of [[oz0(2), oz1(2)], [oz0(0), oz1(0)]] as [number, number][]) {
    S.add(8.1, draw(c, box(SIDE + OPEN_W, 0, zr[0], SIDE + OPEN_W + STILE, FRAME_D, zr[1], { paint: 'tint' }), { w: 0.75 }));
  }
  S.add(8.2, draw(c, box(CW - SIDE, 0, ZB, CW, FRAME_D, ZT, { paint: 'tint' }), { w: 0.75 }));
  S.add(8.2, draw(c, box(0, 0, ZB, SIDE, FRAME_D + 0.5, ZT, { paint: 'tint' }), { w: 0.85 }));
  S.add(9, draw(c, prism({ o: [0, 0, 0], u: [1, 0, 0], w: [0, 1, 0], a: [0, 0, 1] }, roundRect(-8, -8, CW + 16, CD + 12, 3, 3), ZT, ZT + 16, { bevel: 3, bottomBevel: 1.2, paint: 'tint' }), { w: 0.9 }));
  const grain: V3[][] = [];
  for (let k = 0; k < 5; k++) {
    const y = 30 + k * 56 + (k % 2) * 11;
    grain.push([[-4.6, y, ZT + 16.02], [CW + 4.6, y + 4, ZT + 16.02]]);
  }
  S.add(9.1, lines(c, grain, { w: 0.4, color: INK.faint, opacity: 0.5, cap: 'butt' }));
  // Maker's plate on the top rail.
  const mpz = ZT - 6;
  S.add(9.2, draw(c, prism({ o: [0, 0, 0], u: [1, 0, 0], w: [0, 0, 1], a: [0, -1, 0] }, roundRect(CW / 2 - 22, mpz - 4, 44, 8, 1.4, 3), 0, 0.8, { bevel: 0.3 }), { w: 0.55 }));
  S.add(9.3, screwHead(c, [CW / 2 - 18.5, -0.82, mpz], [0, -1, 0], 1.25, 0.4) + screwHead(c, [CW / 2 + 18.5, -0.82, mpz], [0, -1, 0], 1.25, 1.2));
  S.add(9.3, lines(c, [[[CW / 2 - 13, -0.82, mpz + 1.2], [CW / 2 + 13, -0.82, mpz + 1.2]], [[CW / 2 - 9, -0.82, mpz - 1.4], [CW / 2 + 9, -0.82, mpz - 1.4]]], { w: 0.4, color: INK.faint }));

  /* Drawers, each a group moved by its pull and clipped to what is outside. */
  const live: CabinetLive = { pull: perMm, lift: shift(c, [0, 0, 1]), drawers: [] };
  const opened = [0, 1, 2, 3].map((i) => (i === openIdx ? 1 : 0));
  let drawers = '';
  for (const i of drawerOrder(opened)) {
    const spec = specs[i]!;
    const d = drawer(c, i, spec, i === openIdx, liftIdx);
    const base = clipBase(c, i);
    live.drawers[i] = { front: d.front, cards: d.cards, clip: base };
    const pull = i === openIdx ? PULL : 0;
    const t: V2 = [perMm[0] * pull, perMm[1] * pull];
    drawers += `<g data-drawer="${i}"><clipPath id="cf-clip-${i}"><path data-clip d="${clipPath(base, perMm, pull)}"/></clipPath><g clip-path="url(#cf-clip-${i})"><g data-move${pull ? ` transform="translate(${f2(t[0])} ${f2(t[1])})"` : ''}>${d.svg}</g></g></g>`;
  }
  S.add(20, `<g data-drawers>${drawers}</g>`);

  const defs = `<defs><filter id="cf-halo" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="${f1(c.s * 9)}"/></filter></defs>`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    live,
  };
}
