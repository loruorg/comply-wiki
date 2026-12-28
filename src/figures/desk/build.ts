/**
 * The profile desk: a six-channel fader console, one channel per CSF function.
 * The ladder beside each fader is the current profile, the fader is the
 * target, and the tinted segments between the two are the gap list.
 *
 * Drawn in a front elevation with depth (oblique, receding up and to the
 * right), so every fader travels straight up the page.
 */
import {
  type Camera,
  type V2,
  type V3,
  INK,
  SECTION_LIT,
  Scene,
  draw,
  f2,
  fit,
  flat,
  frameAlong,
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
} from '../kit/geo';

export interface Channel {
  /** The two-letter identifier CSF 2.0 gives the function. */
  code: string;
  name: string;
  /** Outcomes (subcategories) the function has. */
  of: number;
  met: number;
  target: number;
}

export const W = 640;
export const H = 430;
/** Segments in each ladder. */
export const SEGMENTS = 12;

const PANEL = { x0: -98, x1: 98, z0: -58, z1: 62, r: 6, depth: 12 };
const TRAVEL: V2 = [-29, 45];
const PITCH = 30;
const chX = (i: number) => (i - 2.5) * PITCH;

const toward: V3 = [0, -1, 0];
const front = (o: V3) => frameAlong(o, toward, [0, 0, 1]);
const plate = { o: [0, 0, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: toward };

export function camera(): Camera {
  const p = PANEL;
  return fit(
    oblique(36, 0.42),
    [
      [p.x0, 0, p.z0],
      [p.x1, 0, p.z0],
      [p.x1, p.depth, p.z1],
      [p.x0, p.depth, p.z1],
      [p.x1, p.depth, p.z0],
    ],
    W,
    H,
    [30, 22, 26, 22],
  );
}

export interface DeskGeo {
  /** Screen x of each channel's centre. */
  x: number[];
  /** Screen y of an empty and of a full channel. */
  y: [number, number];
  /** Half the width of a channel's touch target. */
  half: number;
}

export function buildDesk(channels: Channel[]): { svg: string; geo: DeskGeo } {
  const c = camera();
  setDetail(c.s);
  const lit = { ...INK, ...SECTION_LIT.framework! };
  const S = new Scene();
  const P = PANEL;
  const zAt = (k: number) => TRAVEL[0] + (TRAVEL[1] - TRAVEL[0]) * k;

  S.add(0, draw(c, prism({ ...plate, o: [0, P.depth, 0] }, roundRect(P.x0, P.z0, P.x1 - P.x0, P.z1 - P.z0, P.r), 0, P.depth, { bevel: 1.5, paint: 'tint' }), { w: 0.95 }));
  for (const [x, z] of [
    [P.x0 + 6.5, P.z0 + 6.5],
    [P.x1 - 6.5, P.z0 + 6.5],
    [P.x0 + 6.5, P.z1 - 6.5],
    [P.x1 - 6.5, P.z1 - 6.5],
  ] as V2[]) {
    S.add(1, screw(c, front([x, 0, z]), 0, 0, 0, 2, true, x < 0 ? 0.5 : -0.6));
  }

  // Marks the channel the arrow keys act on. Shown while the desk has focus.
  const mark = roundRect(chX(0) - 13.5, -51, 27, 104, 3).map(([x, z]) => [x, 0, z] as V3);
  S.add(1.5, `<g data-focus opacity="0"><path d="${pathOf(c, mark)}" fill="${lit.lit[2]}" stroke="${lit.litLine}" stroke-width="1.2"/></g>`);

  channels.forEach((ch, i) => {
    const x = chX(i);

    /* Ladder: a dark strip of segments, lit from the foot. */
    const lx = x - 10.5;
    const lw = 6.4;
    S.add(2, flat(c, roundRect(lx - 1.2, TRAVEL[0] - 1.2, lw + 2.4, TRAVEL[1] - TRAVEL[0] + 2.4, 1.2).map(([p, q]) => [p, 0, q] as V3), '#3a3f48', { stroke: INK.line, w: 0.6 }));
    const step = (TRAVEL[1] - TRAVEL[0]) / SEGMENTS;
    let seg = '';
    for (let k = 0; k < SEGMENTS; k++) {
      const z = TRAVEL[0] + k * step;
      const state = segmentState(k, ch.met / ch.of, ch.target / ch.of);
      seg += flat(c, ([[lx, z + 0.45], [lx + lw, z + 0.45], [lx + lw, z + step - 0.45], [lx, z + step - 0.45]] as V2[]).map(([p, q]) => [p, 0, q] as V3), SEGMENT_FILL[state], { attrs: 'data-seg' });
    }
    S.add(2.1, `<g data-ladder="${i}">${seg}</g>`);

    /* Fader slot and scale. */
    const fx = x + 4.6;
    S.add(2.2, flat(c, roundRect(fx - 1.1, TRAVEL[0] - 3, 2.2, TRAVEL[1] - TRAVEL[0] + 6, 1.1).map(([p, q]) => [p, 0, q] as V3), INK.void, { stroke: INK.line, w: 0.6 }));
    const ticks: V3[][] = [];
    for (let k = 0; k <= 4; k++) ticks.push([[fx + 7.2, 0, zAt(k / 4)], [fx + 9.4, 0, zAt(k / 4)]]);
    S.add(2.2, lines(c, ticks, { w: 0.7 }));

    /* Fader cap, drawn at the foot of its travel and moved up the page. */
    const z0 = TRAVEL[0];
    const rise = c.s * (TRAVEL[1] - TRAVEL[0]) * (ch.target / ch.of);
    const cap = prism({ ...plate, o: [0, -1.4, 0] }, roundRect(fx - 6, z0 - 4.6, 12, 9.2, 1.4), 0, 6.4, { bevel: 1.1 });
    S.add(
      3,
      `<g data-cap="${i}" transform="translate(0 ${f2(-rise)})">` +
        `<path d="${pathOf(c, roundRect(fx - 4.6, z0 - 7, 12, 9.2, 1.4).map(([p, q]) => [p, 0, q] as V3))}" fill="#1d2129" fill-opacity=".22" filter="url(#dk-soft)"/>` +
        draw(c, cap, { lit: true, ink: lit, w: 0.85 }) +
        line(c, [[fx - 4.6, -7.8, z0], [fx + 4.6, -7.8, z0]], { w: 1.7, color: lit.litLine, cap: 'butt' }) +
        `</g>`,
    );

    S.add(4, planeText(c, [x - 0.4, 0, -46], [1, 0, 0], [0, 0, -1], ch.code, { size: 8.4, anchor: 'middle', family: 'cond', weight: 700 }));
  });

  const defs = `<defs><filter id="dk-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${f2(c.s * 0.7)}"/></filter></defs>`;
  const px = (i: number) => project(c, [chX(i), 0, 0])[0];
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    geo: {
      x: channels.map((_, i) => px(i)),
      y: [project(c, [0, 0, TRAVEL[0]])[1], project(c, [0, 0, TRAVEL[1]])[1]],
      half: (c.s * PITCH) / 2,
    },
  };
}

export type SegmentState = 'met' | 'gap' | 'off';
export const SEGMENT_FILL: Record<SegmentState, string> = { met: '#a585b8', gap: '#f3e9f7', off: '#565c67' };

/** Whether ladder segment k is met, in the gap, or beyond the target. Shares are 0 to 1. */
export function segmentState(k: number, met: number, target: number): SegmentState {
  const mid = (k + 0.5) / SEGMENTS;
  return mid <= met ? 'met' : mid <= target ? 'gap' : 'off';
}
