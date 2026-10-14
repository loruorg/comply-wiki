/**
 * The observation window, as a strip-chart recorder. A Type 2 report tests
 * how controls behaved over a period, so the period is drawn the way an
 * instrument records one: chart paper running under a pen, the pen down and
 * writing only while the window is open, the report flagged about ten weeks
 * after it closes. The selector sets the window: three, six or twelve months.
 *
 * Front elevation with depth (oblique), so the paper reads as a true time axis.
 */
import {
  type Camera,
  type V3,
  INK,
  SECTION_LIT,
  Scene,
  cylinder,
  draw,
  f1,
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
  roundRect,
  screw,
  setDetail,
  shift,
  box,
} from '../kit/geo';

export const W = 640;
export const H = 430;

/* Geometry, mm. Front face of the case at y = 0, depth recedes up and right. */
const CX = 150; // half width of the case
const CZ = 160; // case height
const CY = 96; // case depth
const OX = 112; // half width of the chart opening
const OZ0 = 70;
const OZ1 = 140;
const PAPER_Y = 8;
const ROLL_R = 7;
const ROLL_X = OX - 9;
const PZ0 = 74; // paper strip
const PZ1 = 136;
const GZ0 = 81; // printed grid
const GZ1 = 127;
export const MM_PER_MONTH = 28;
export const PEN_X = 50;
export const TRACE_Z = 100;
export const REPORT_GAP = 70 / 30.44; // ten weeks, in months
export const WINDOWS = [3, 6, 12] as const;
const MONTHS_SHOWN = 16;

export function camera(): Camera {
  const base = oblique(34, 0.42);
  const pts: V3[] = [
    [-CX - 4, 0, -10],
    [CX + 4, 0, -10],
    [CX + 4, CY, CZ + 14],
    [-CX - 4, CY, CZ + 14],
    [CX + 4, CY, -10],
    [-CX, -14, 40],
  ];
  return fit(base, pts, W, H, [30, 22, 18, 22]);
}

/** Screen x of month m on the paper when the paper has run to month t. */
export const paperShift = (c: Camera, t: number): [number, number] => shift(c, [-(t * MM_PER_MONTH), 0, 0]);

/** The evidence trace from the window's opening to month `to`, in paper coordinates (paper at t = 0). */
export function tracePath(c: Camera, to: number): string {
  if (to <= 0) return '';
  const pts: V3[] = [];
  const step = 0.05;
  for (let m = 0; m <= to + 1e-9; m += step) {
    const z = TRACE_Z + 1.6 * Math.sin(m * 9.1) + 0.9 * Math.sin(m * 23.7 + 1.3) + 0.5 * Math.sin(m * 51.3);
    pts.push([PEN_X + m * MM_PER_MONTH, PAPER_Y - 0.06, z]);
  }
  if (pts.length < 2) return '';
  return pathOf(c, pts, false);
}

/** The printed window band on the paper, months 0 to w. */
export function bandPath(c: Camera, w: number): string {
  const x0 = PEN_X;
  const x1 = PEN_X + w * MM_PER_MONTH;
  return pathOf(c, [
    [x0, PAPER_Y - 0.03, GZ0],
    [x1, PAPER_Y - 0.03, GZ0],
    [x1, PAPER_Y - 0.03, GZ1],
    [x0, PAPER_Y - 0.03, GZ1],
  ]);
}

export function reportX(c: Camera, w: number): number {
  return project(c, [PEN_X + (w + REPORT_GAP) * MM_PER_MONTH, PAPER_Y, 0])[0] - project(c, [PEN_X, PAPER_Y, 0])[0];
}

export function rollerKnurl(c: Camera, side: -1 | 1, phase: number): string {
  return knurl(c, [side * ROLL_X, PAPER_Y + ROLL_R, PZ0 - 3], [0, 0, 1], ROLL_R, 0, PZ1 - PZ0 + 6, 20, { phase, hint: [1, 0, 0], color: '#8b919b' });
}

export interface RecorderOut {
  svg: string;
  pen: [number, number];
  knob: [number, number];
  toggle: [number, number];
}

export function buildRecorder(window: number, t: number): RecorderOut {
  const c = camera();
  setDetail(c.s);
  const lit = { ...INK, ...SECTION_LIT.attest! };
  const sec = SECTION_LIT.attest!.litLine;
  const S = new Scene();
  const toward: V3 = [0, -1, 0];
  const front = (o: V3) => frameAlong(o, toward, [0, 0, 1]);
  const faceF = { o: [0, 0, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: [0, -1, 0] as V3 };

  /* Shadow, feet, case. */
  S.add(0, `<path d="${pathOf(c, [[-CX - 6, 4, 0], [CX + 6, 4, 0], [CX + 12, CY + 10, 0], [-CX, CY + 10, 0]])}" fill="#1d2129" fill-opacity=".14" filter="url(#rc-halo)"/>`);
  for (const [x, y] of [
    [-CX + 16, CY - 14],
    [CX - 16, CY - 14],
    [-CX + 16, 14],
    [CX - 16, 14],
  ] as [number, number][]) {
    S.add(1, draw(c, lathe([x, y, -9], [0, 0, 1], [[0, 7], [1.2, 8.4, 1], [9, 8.4], [9, 0]], { paint: 'tint' }), { w: 0.7 }));
  }
  const caseF = { o: [0, CY, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: [0, -1, 0] as V3 };
  S.add(2, draw(c, prism(caseF, roundRect(-CX, 0, CX * 2, CZ, 9, 6), 0, CY, { bevel: 3, paint: 'tint' }), { w: 0.95 }));
  // Vents on the right side: closed slots, seen on the receding face.
  for (let k = 0; k < 6; k++) {
    const y0 = 22 + k * 10;
    const slot = roundRect(y0, 52, 4.2, 66, 2.1, 3).map(([y, z]) => [CX + 0.05, y, z] as V3);
    S.add(2.1, flat(c, slot, '#7d838c', { stroke: INK.line, w: 0.45 }));
  }

  /* Carrying handle on the top: two hinge blocks and a folded bar. */
  for (const x of [-78, 78]) {
    S.add(3, draw(c, box(x - 9, 38, CZ, x + 9, 58, CZ + 9, { bevel: 1, paint: 'tint' }), { w: 0.7 }));
    S.add(3.05, draw(c, cylinder([x + (x < 0 ? 9 : -9), 48, CZ + 4.6], [x < 0 ? 1 : -1, 0, 0], 2.6, 4, { segs: 20 }), { w: 0.6 }));
  }
  S.add(3.1, draw(c, cylinder([-70, 48, CZ + 4.6], [1, 0, 0], 3.4, 140, { segs: 28, bevel: 0.8 }), { w: 0.8 }));

  /* Front panel: a recessed field with corner screws. */
  S.add(4, flat(c, roundRect(-CX + 10, 10, CX * 2 - 20, CZ - 20, 4, 4).map(([x, z]) => [x, -0.05, z] as V3), 'none', { stroke: INK.faint, w: 0.55 }));
  for (const [x, z] of [
    [-CX + 18, 18],
    [CX - 18, 18],
    [-CX + 18, CZ - 18],
    [CX - 18, CZ - 18],
  ] as [number, number][]) {
    S.add(4.1, screw(c, front([x, -0.05, z]), 0, 0, 0, 2.6, true, x < 0 ? 0.5 : -0.7));
  }

  /* Chart opening: dark recess, platen, rollers, then the paper. All of it
     sits behind the front face, so it is clipped to the opening there. */
  const I = new Scene();
  const opening = roundRect(-OX, OZ0, OX * 2, OZ1 - OZ0, 3, 3);
  I.add(5, flat(c, opening.map(([x, z]) => [x, PAPER_Y + 10, z] as V3), '#3a3f48'));
  // Inner walls seen from the front right: the left wall and the floor.
  I.add(5.1, flat(c, [[-OX, 0, OZ0], [-OX, PAPER_Y + 10, OZ0], [-OX, PAPER_Y + 10, OZ1], [-OX, 0, OZ1]], '#c3c8cf'));
  I.add(5.1, flat(c, [[-OX, 0, OZ0], [OX, 0, OZ0], [OX, PAPER_Y + 10, OZ0], [-OX, PAPER_Y + 10, OZ0]], '#d6dae0'));
  // Platen: the flat plate the paper runs over.
  I.add(5.2, flat(c, roundRect(-ROLL_X, PZ0 - 3, ROLL_X * 2, PZ1 - PZ0 + 6, 1, 2).map(([x, z]) => [x, PAPER_Y + 1, z] as V3), '#e8ebef', { stroke: INK.faint, w: 0.5 }));
  // Rollers at both ends of the run, axis vertical; their knurl turns with the paper.
  for (const side of [-1, 1] as const) {
    const o: V3 = [side * ROLL_X, PAPER_Y + ROLL_R, PZ0 - 3];
    I.add(5.3, draw(c, cylinder(o, [0, 0, 1], ROLL_R, PZ1 - PZ0 + 6, { segs: 36, hint: [1, 0, 0] }), { w: 0.75, inner: `<g data-roll="${side}">${rollerKnurl(c, side, 0)}</g>` }));
    I.add(5.35, draw(c, cylinder([o[0], o[1], PZ1 + 3], [0, 0, 1], ROLL_R + 1.6, 1.4, { segs: 36, hint: [1, 0, 0], bevel: 0.3 }), { w: 0.6 }));
  }

  // The paper strip: preprinted grid, months, sprocket holes, the planned
  // window and the report flag. Drawn once at t = 0 and slid by the script.
  const p = (x: number, z: number): V3 => [x, PAPER_Y, z];
  const x0 = PEN_X - 8 * MM_PER_MONTH;
  const x1 = PEN_X + MONTHS_SHOWN * MM_PER_MONTH;
  let paper = flat(c, [p(x0, PZ0), p(x1, PZ0), p(x1, PZ1), p(x0, PZ1)], '#ffffff');
  paper += `<path data-band d="${bandPath(c, window)}" fill="${lit.lit[2]}"/>`;
  const minor: V3[][] = [];
  const major: V3[][] = [];
  for (let k = -8 * 4; k <= MONTHS_SHOWN * 4; k++) {
    const x = PEN_X + (k / 4) * MM_PER_MONTH;
    (k % 4 === 0 ? major : minor).push([p(x, GZ0), p(x, GZ1)]);
  }
  const rows: V3[][] = [];
  for (let k = 0; k <= 4; k++) rows.push([p(x0, GZ0 + k * ((GZ1 - GZ0) / 4)), p(x1, GZ0 + k * ((GZ1 - GZ0) / 4))]);
  paper += lines(c, minor, { w: 0.35, color: '#c9ced5' });
  paper += lines(c, rows, { w: 0.4, color: '#c9ced5', cap: 'butt' });
  paper += lines(c, major, { w: 0.6, color: '#9aa0a9' });
  for (let m = -8; m <= MONTHS_SHOWN; m++) {
    if (m < 0) continue;
    paper += planeText(c, p(PEN_X + m * MM_PER_MONTH + 1.2, GZ1 + 2.2), [1, 0, 0], [0, 0, -1], String(m), { size: 4.6, family: 'mono', weight: 600, color: '#4c5057' });
  }
  const holes: string[] = [];
  for (let x = x0 + 3; x < x1; x += 7) {
    for (const z of [PZ0 + 3.2, PZ1 - 3.2]) holes.push(pathOf(c, roundRect(x - 1.2, z - 0.8, 2.4, 1.6, 0.6, 2).map(([u, v]) => p(u, v))));
  }
  paper += `<path d="${holes.join('')}" fill="#8b919b"/>`;
  // Window edges and the report flag, in the section colour.
  paper += `<path data-band-edge d="${pathOf(c, [p(PEN_X, GZ0), p(PEN_X, GZ1)], false)}${pathOf(c, [p(PEN_X + window * MM_PER_MONTH, GZ0), p(PEN_X + window * MM_PER_MONTH, GZ1)], false)}" stroke="${sec}" stroke-width=".9" fill="none" data-edges/>`;
  const rx = PEN_X + (window + REPORT_GAP) * MM_PER_MONTH;
  const rShift = 0;
  paper += `<g data-report transform="translate(${rShift} 0)">${line(c, [p(rx, GZ0), p(rx, GZ1 - 9)], { w: 1.3, color: sec, cap: 'butt' })}${flat(c, [p(rx, GZ1 - 9), p(rx + 13, GZ1 - 6.5), p(rx, GZ1 - 4)], sec)}${planeText(c, p(rx + 1.6, GZ0 + 3), [1, 0, 0], [0, 0, -1], 'REPORT', { size: 3.4, family: 'sans', weight: 700, color: sec, tracking: 0.3 })}</g>`;
  paper += `<path data-trace d="${tracePath(c, Math.min(t, window))}" fill="none" stroke="${sec}" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round"/>`;
  const clip = pathOf(c, [[-ROLL_X, PAPER_Y, PZ0], [ROLL_X, PAPER_Y, PZ0], [ROLL_X, PAPER_Y, PZ1], [-ROLL_X, PAPER_Y, PZ1]]);
  const sh = paperShift(c, t);
  I.add(5.4, `<clipPath id="rc-paper"><path d="${clip}"/></clipPath><g clip-path="url(#rc-paper)"><g data-paper transform="translate(${f2(sh[0])} ${f2(sh[1])})">${paper}</g></g>`);
  // A faint shade where the paper turns onto each roller.
  for (const side of [-1, 1]) {
    const xa = side * ROLL_X;
    const xb = side * (ROLL_X - 9);
    I.add(5.45, `<path d="${pathOf(c, [p(Math.min(xa, xb), PZ0), p(Math.max(xa, xb), PZ0), p(Math.max(xa, xb), PZ1), p(Math.min(xa, xb), PZ1)])}" fill="#1d2129" fill-opacity=".06"/>`);
  }
  const openClip = pathOf(c, roundRect(-OX, OZ0, OX * 2, OZ1 - OZ0, 3, 3).map(([x, z]) => [x, 0, z] as V3));
  S.add(5, `<clipPath id="rc-open"><path d="${openClip}"/></clipPath><g clip-path="url(#rc-open)">${I.svg()}</g>`);
  // Bezel round the opening.
  // Bezel round the opening: a frame, so it is drawn as four bars that meet.
  const bz = 5;
  for (const [a, b, c0, d0] of [
    [-OX - bz, OZ1, OX + bz, OZ1 + bz],
    [-OX - bz, OZ0 - bz, OX + bz, OZ0],
    [-OX - bz, OZ0, -OX, OZ1],
    [OX, OZ0, OX + bz, OZ1],
  ] as [number, number, number, number][]) {
    S.add(5.5, draw(c, box(a, -1.4, b, c0, 0, d0, { bevel: 0.4 }), { w: 0.6 }));
  }
  S.add(5.55, flat(c, roundRect(-OX - bz, OZ0 - bz, (OX + bz) * 2, OZ1 - OZ0 + 2 * bz, 2, 3).map(([x, z]) => [x, -1.42, z] as V3), 'none', { stroke: INK.line, w: 0.8 }));

  /* Pen carriage: a rail on two brackets in front of the opening, a block on
     the rail, an arm reaching back to the paper, the nib on the trace. */
  const RAIL_Y = -6;
  for (const z of [OZ0 - 9, OZ1 + 9]) {
    S.add(6, draw(c, box(PEN_X - 6, -4, z - 4, PEN_X + 6, 0, z + 4, { bevel: 0.6 }), { w: 0.7 }));
    S.add(6.05, draw(c, box(PEN_X - 3, RAIL_Y - 3, z - 3.5, PEN_X + 3, -4, z + 3.5, { bevel: 0.5 }), { w: 0.65 }));
    S.add(6.1, screw(c, front([PEN_X, -4.02, z + (z < OZ0 ? -2.2 : 2.2)]), 0, 0, 0, 1.0, false));
  }
  S.add(6.2, draw(c, cylinder([PEN_X, RAIL_Y, OZ0 - 9], [0, 0, 1], 1.8, OZ1 - OZ0 + 18, { segs: 18 }), { w: 0.6 }));
  // Solenoid that lifts the pen, on the top bracket, with its lamp.
  S.add(6.3, draw(c, box(PEN_X + 6, -12, OZ1 + 3, PEN_X + 26, -4, OZ1 + 15, { bevel: 0.8 }), { w: 0.75 }));
  S.add(6.35, lines(c, [0, 1, 2, 3].map((k) => [[PEN_X + 9 + k * 4, -12.02, OZ1 + 5], [PEN_X + 9 + k * 4, -12.02, OZ1 + 13]] as V3[]), { w: 0.4, color: INK.faint }));
  const lampP = project(c, [PEN_X + 31, -6, OZ1 + 9]);
  S.add(6.4, draw(c, cylinder([PEN_X + 31, -4, OZ1 + 9], toward, 3.2, 2.2, { segs: 22 }), { w: 0.6 }));
  S.add(6.45, `<circle data-lamp cx="${f1(lampP[0])}" cy="${f1(lampP[1])}" r="${f2(c.s * 2.1)}" fill="${t < window ? sec : '#d9dde2'}" stroke="${INK.line}" stroke-width=".5"/>`);
  // The carriage and the pen: one group, the accent. It stays put; the paper moves.
  let pen = draw(c, box(PEN_X - 5, RAIL_Y - 4, TRACE_Z - 6, PEN_X + 5, RAIL_Y + 4, TRACE_Z + 6, { bevel: 0.8 }), { w: 0.8, lit: true, ink: lit });
  pen += draw(c, cylinder([PEN_X + 5, RAIL_Y, TRACE_Z], [1, 0, 0], 1.8, 3, { segs: 16 }), { w: 0.6 });
  pen += draw(c, lathe([PEN_X + 8, RAIL_Y, TRACE_Z], [1, 0, 0], [[0, 2.6], [1, 3.2, 1], [4.2, 3.2], [4.8, 2.4, 1], [5, 0]], { segs: 22 }), { w: 0.7, inner: knurl(c, [PEN_X + 8, RAIL_Y, TRACE_Z], [1, 0, 0], 3.2, 1, 4.2, 16, { hint: [0, 0, 1] }) });
  const arm: V3[] = [
    [PEN_X - 1.4, RAIL_Y + 4, TRACE_Z + 1.5],
    [PEN_X + 1.4, RAIL_Y + 4, TRACE_Z + 1.5],
    [PEN_X + 0.5, PAPER_Y - 1.2, TRACE_Z + 0.4],
    [PEN_X - 0.5, PAPER_Y - 1.2, TRACE_Z + 0.4],
  ];
  pen += flat(c, arm, lit.lit[1], { stroke: lit.litLine, w: 0.6 });
  const nib = project(c, [PEN_X, PAPER_Y - 0.1, TRACE_Z]);
  pen += `<circle cx="${f1(nib[0])}" cy="${f1(nib[1])}" r="${f2(c.s * 0.9)}" fill="${sec}"/>`;
  S.add(6.6, `<g data-pen>${pen}</g>`);

  /* Controls: window selector, month counter, run switch, label plate. */
  const KX = -104;
  const KZ = 38;
  S.add(7, draw(c, cylinder([KX, 0, KZ], toward, 13, 1.2, { segs: 48, bevel: 0.3 }), { w: 0.6 }));
  WINDOWS.forEach((w, i) => {
    const a = (-50 + i * 50) * (Math.PI / 180);
    const tip: V3 = [KX + Math.sin(a) * 15.5, -1.25, KZ + Math.cos(a) * 15.5];
    const tail: V3 = [KX + Math.sin(a) * 13.2, -1.25, KZ + Math.cos(a) * 13.2];
    S.add(7.05, line(c, [tail, tip], { w: 0.8 }));
    const lp: V3 = [KX + Math.sin(a) * 21, -1.25, KZ + Math.cos(a) * 21 - 1.6];
    S.add(7.05, planeText(c, lp, [1, 0, 0], [0, 0, -1], String(w), { size: 4.4, anchor: 'middle', family: 'mono', weight: 700, color: '#3a3f48' }));
  });
  S.add(7.1, draw(c, lathe([KX, -1.2, KZ], toward, [[0, 9.4], [0.8, 10.4, 1], [7.4, 10.4], [8.4, 9, 1], [8.8, 0]]), { w: 0.85, inner: knurl(c, [KX, -1.2, KZ], toward, 10.4, 0.8, 7.4, 44, { hint: [0, 0, 1] }) }));
  const kc = project(c, [KX, -10, KZ]);
  const ka = (-50 + WINDOWS.indexOf(window as 3 | 6 | 12) * 50);
  S.add(7.2, `<g data-knob transform="rotate(${ka} ${f2(kc[0])} ${f2(kc[1])})">${line(c, [[KX, -10.02, KZ + 1.5], [KX, -10.02, KZ + 7.6]], { w: 1.4, cap: 'round' })}</g>`);

  // Month counter: three drums, months to a tenth.
  const cw = { x: -30, z: 28, w: 42, h: 15 };
  const slot = roundRect(cw.x, cw.z, cw.w, cw.h, 1.2, 2).map(([x, z]) => [x, -0.02, z] as V3);
  S.add(7.3, draw(c, prism(faceF, roundRect(cw.x - 4, cw.z - 4, cw.w + 8, cw.h + 8, 2.4, 3), 0, 1.2, { bevel: 0.4 }), { w: 0.7 }));
  S.add(7.31, flat(c, slot.map(([x, , z]) => [x, -1.22, z] as V3), '#2a2e36'));
  const drumW = (cw.w - 4) / 3;
  const months = Math.max(0, t);
  const digits = [Math.floor(months / 10) % 10, Math.floor(months) % 10, Math.floor(months * 10) % 10];
  for (let k = 0; k < 3; k++) {
    const dx = cw.x + 1 + k * (drumW + 1);
    const bands: [number, number, string][] = [
      [0, 0.18, '#c9cdd4'],
      [0.18, 0.34, '#eceef1'],
      [0.34, 0.66, '#ffffff'],
      [0.66, 0.82, '#e4e7eb'],
      [0.82, 1, '#bfc4cc'],
    ];
    for (const [a, b, col] of bands) {
      const z0 = cw.z + 1 + (cw.h - 2) * a;
      const z1 = cw.z + 1 + (cw.h - 2) * b;
      S.add(7.32, flat(c, [[dx, -1.0, z0], [dx + drumW, -1.0, z0], [dx + drumW, -1.0, z1], [dx, -1.0, z1]], k === 2 ? (col === '#ffffff' ? lit.lit[2] : col) : col));
    }
    S.add(7.33, `<g data-digit="${k}">${planeText(c, [dx + drumW / 2, -1.02, cw.z + cw.h / 2 - 3.4], [1, 0, 0], [0, 0, -1], String(digits[k]), { size: 9.5, anchor: 'middle', family: 'mono', weight: 600 })}</g>`);
  }
  S.add(7.34, flat(c, [[cw.x + 1 + 2 * (drumW + 1) - 1.4, -1.03, cw.z + 3.2], [cw.x + 1 + 2 * (drumW + 1) - 0.4, -1.03, cw.z + 3.2], [cw.x + 1 + 2 * (drumW + 1) - 0.4, -1.03, cw.z + 4.2], [cw.x + 1 + 2 * (drumW + 1) - 1.4, -1.03, cw.z + 4.2]], INK.line));

  // Label plate: the one engraved label.
  S.add(7.4, draw(c, prism(faceF, roundRect(28, 28, 48, 15, 1.6, 3), 0, 0.9, { bevel: 0.3 }), { w: 0.6 }));
  S.add(7.41, screw(c, front([32.5, -0.92, 35.5]), 0, 0, 0, 1.2, true, 0.3) + screw(c, front([71.5, -0.92, 35.5]), 0, 0, 0, 1.2, true, 1.1));
  S.add(7.42, planeText(c, [52, -0.94, 33.6], [1, 0, 0], [0, 0, -1], 'TYPE 2', { size: 5.2, anchor: 'middle', family: 'cond', weight: 700, tracking: 0.6, color: '#3a3f48' }));

  // Run switch: base plate, bushing, hex nut, bat handle.
  const TX = 110;
  const TZ = 36;
  S.add(7.5, draw(c, prism(faceF, roundRect(TX - 9, TZ - 13, 18, 26, 2, 3), 0, 1.2, { bevel: 0.4 }), { w: 0.65 }));
  S.add(7.51, screw(c, front([TX, -1.22, TZ + 9.5]), 0, 0, 0, 1.1, true, 0.2) + screw(c, front([TX, -1.22, TZ - 9.5]), 0, 0, 0, 1.1, true, 1.3));
  S.add(7.52, draw(c, prism(front([TX, 0, TZ]), [[5, 0], [2.5, 4.33], [-2.5, 4.33], [-5, 0], [-2.5, -4.33], [2.5, -4.33]], 1.2, 3.6, { bevel: 0.3 }), { w: 0.6 }));
  S.add(7.53, draw(c, cylinder([TX, -3.6, TZ], toward, 3, 3.2, { segs: 20 }), { w: 0.6 }));
  // Both positions are drawn; the script shows one. Up is running.
  const tgl = (up: boolean) => {
    const axis: V3 = [0, -0.62, up ? 0.78 : -0.78];
    return draw(c, lathe([TX, -6.8, TZ], axis, [[0, 1.7], [11, 1.25, 1], [11.6, 1.9, 1], [13, 1.7, 1], [13.6, 0]], { segs: 16, hint: [1, 0, 0] }), { w: 0.65 });
  };
  const running = t < window + REPORT_GAP;
  S.add(7.54, `<g data-toggle="up" opacity="${running ? 1 : 0}">${tgl(true)}</g><g data-toggle="down" opacity="${running ? 0 : 1}">${tgl(false)}</g>`);

  const defs = `<defs><filter id="rc-halo" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="${f1(c.s * 7)}"/></filter></defs>`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    pen: project(c, [PEN_X, PAPER_Y, TRACE_Z]),
    knob: kc,
    toggle: project(c, [TX, -8, TZ]),
  };
}
