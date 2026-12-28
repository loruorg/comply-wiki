/**
 * The certificate cycle: a program time switch, the kind that runs a boiler or
 * a sign. One turn of the wheel is one certificate. Pins on the rim stand at
 * the months something falls due; each one tips the pawl as it passes, and the
 * pawl drops the card for that event into its window.
 *
 * Drawn in a front elevation with depth (oblique, receding up and to the
 * right), so the wheel is true and turns as a plain rotation.
 */
import {
  type Camera,
  type V2,
  type V3,
  INK,
  SECTION_LIT,
  Scene,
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
} from '../kit/geo';
import type { SectionKey } from '@/data/types';

export interface CycleEvent {
  /** Month the pin stands at. */
  at: number;
  /** Word on the card that drops. */
  card: string;
}

export interface CycleCfg {
  id: string;
  section: SectionKey;
  /** Months in one turn of the wheel. */
  span: number;
  majorEvery: number;
  events: CycleEvent[];
  /** Months in which something may be submitted, shaded on the wheel. */
  window?: [number, number];
}

export const W = 640;
export const H = 430;

const CX = -31;
const CZ = 2;
const R_WHEEL = 47;
const R_PIN = 50.6;
const FACE_Y = -7;
const PIVOT: V2 = [CX + R_WHEEL + 11.6, CZ];
const PAWL = 11.4;
const WIN = { x: 40, w: 38, h: 17 };
const CASE = { x0: -87, x1: 87, z0: -55, z1: 59, r: 7, depth: 12 };
/** Degrees either side of a pin in which it holds the pawl up. */
const REACH = 7;
const TIP = 0.3;

const toward: V3 = [0, -1, 0];
const front = (o: V3) => frameAlong(o, toward, [0, 0, 1]);
const plate = { o: [0, 0, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: toward };

export function camera(): Camera {
  const c = CASE;
  const pts: V3[] = [
    [c.x0, 0, c.z0],
    [c.x1, 0, c.z0],
    [c.x1, c.depth, c.z1],
    [c.x0, c.depth, c.z1],
    [c.x1, c.depth, c.z0],
    [CX - R_WHEEL, FACE_Y - 2, CZ - R_WHEEL],
  ];
  return fit(oblique(36, 0.42), pts, W, H, [30, 24, 26, 24]);
}

export const hub = (c: Camera): [number, number] => project(c, [CX, FACE_Y, CZ]);

/** Knurl on the wheel's rim, redrawn by the page script as it turns. */
export const rimKnurl = (c: Camera, deg: number): string =>
  knurl(c, [CX, 0, CZ], toward, R_WHEEL, 0.9, 6, 96, { phase: (-deg * Math.PI) / 180, hint: [0, 0, 1] });

/** Pawl angle for a wheel reading: a pin under the tip lifts it, then lets it fall. */
export function pawlAt(events: readonly number[], span: number, v: number): number {
  let a = 0;
  for (const at of events) {
    const d = ((v - at) / span) * 360;
    if (d <= -REACH || d >= REACH) continue;
    // Rides up the leading flank, holds on the crest, and drops off the back.
    const k = d < 0 ? Math.sin(((d + REACH) / REACH) * (Math.PI / 2)) : 1 - (d / REACH) ** 3;
    a = Math.max(a, k * TIP);
  }
  return a;
}

/** The pawl: a tapered finger on a pivot screw, with its tip on the wheel's rim. */
export function pawlSvg(c: Camera, angle: number): string {
  const turn = ([x, z]: V2): V2 => {
    const s = Math.sin(-angle);
    const k = Math.cos(-angle);
    return [PIVOT[0] + x * k - z * s, PIVOT[1] + x * s + z * k];
  };
  const plan = ([[-PAWL, 0.7], [-PAWL, -0.7], [-1, -3.1], [3.4, -2.6], [3.4, 2.6], [-1, 3.1]] as V2[]).map(turn);
  return (
    draw(c, prism(plate, plan, 6.6, 8.6, { bevel: 0.35 }), { w: 0.75 }) +
    draw(c, cylinder([PIVOT[0], -8.6, PIVOT[1]], toward, 2, 1, { bevel: 0.25, segs: 28 }), { w: 0.65 }) +
    screw(c, front([PIVOT[0], -9.6, PIVOT[1]]), 0, 0, 0, 1.4, true, 0.7 - angle)
  );
}

export function buildCycle(cfg: CycleCfg, rest: number): { svg: string; hub: [number, number]; drop: number } {
  const c = camera();
  setDetail(c.s);
  const lit = { ...INK, ...SECTION_LIT[cfg.section]! };
  const S = new Scene();
  const id = `cy-${cfg.id}`;
  const deg = 360 / cfg.span;
  const [hx, hy] = hub(c);

  /* ---- Case ------------------------------------------------------------- */
  const K = CASE;
  const caseF = { ...plate, o: [0, K.depth, 0] as V3 };
  S.add(0, draw(c, prism(caseF, roundRect(K.x0, K.z0, K.x1 - K.x0, K.z1 - K.z0, K.r), 0, K.depth, { bevel: 1.6, paint: 'tint' }), { w: 0.95 }));
  for (const [x, z] of [
    [K.x0 + 7, K.z0 + 7],
    [K.x1 - 7, K.z0 + 7],
    [K.x0 + 7, K.z1 - 7],
    [K.x1 - 7, K.z1 - 7],
  ] as V2[]) {
    S.add(1, screw(c, front([x, 0, z]), 0, 0, 0, 2.2, true, x < 0 ? 0.5 : -0.6));
  }

  /* ---- Wheel ------------------------------------------------------------- */
  const under = circlePlan(CX + 2.6, CZ - 3, R_WHEEL + 1, 72).map(([x, z]) => [x, 0, z] as V3);
  S.add(2, `<path d="${pathOf(c, under)}" fill="#1d2129" fill-opacity=".2" filter="url(#${id}-soft)"/>`);
  const wheel = lathe([CX, 0, CZ], toward, [
    [0, R_WHEEL - 0.5],
    [0.6, R_WHEEL],
    [6.3, R_WHEEL],
    [7, R_WHEEL - 0.7],
    [7, 0],
  ]);
  S.add(3, draw(c, wheel, { w: 0.95, inner: `<g data-knurl>${rimKnurl(c, rest * deg)}</g>` }));

  /* Everything printed on or pinned to the wheel sits in one group that turns
     about the hub. Month 0 is drawn at the pawl (three o'clock); later months
     run back from it anticlockwise, so they arrive as the wheel turns. */
  const on = (r: number, v: number, off = 0): V3 => {
    const t = ((v * deg + off) * Math.PI) / 180;
    return [CX + r * Math.cos(t), FACE_Y, CZ + r * Math.sin(t)];
  };
  const arc = (r0: number, r1: number, v0: number, v1: number): V3[] => {
    const n = 40;
    const pts = (r: number) => Array.from({ length: n + 1 }, (_, i) => on(r, v0 + ((v1 - v0) * i) / n));
    return [...pts(r1), ...pts(r0).reverse()];
  };
  let dial = '';
  const dialF = front([CX, 0, CZ]);
  dial += flat(c, ringPts(dialF, 44, -FACE_Y), INK.paper);
  if (cfg.window) dial += flat(c, arc(36.4, 44, cfg.window[0], cfg.window[1]), lit.lit[1]);
  dial += line(c, ringPts(dialF, 44, -FACE_Y), { w: 0.55 });
  dial += line(c, ringPts(dialF, 36.4, -FACE_Y), { w: 0.4, color: INK.faint });
  const minor: V3[][] = [];
  const major: V3[][] = [];
  for (let v = 0; v < cfg.span; v++) (v % cfg.majorEvery === 0 ? major : minor).push([on(44, v), on(v % cfg.majorEvery === 0 ? 37.6 : 40.8, v)]);
  dial += lines(c, minor, { w: 0.6 }) + lines(c, major, { w: 1.3, cap: 'butt' });
  for (let v = 0; v < cfg.span; v += cfg.majorEvery) {
    const t = (v * deg * Math.PI) / 180;
    const u: V3 = [Math.cos(t), 0, Math.sin(t)];
    const down: V3 = [Math.sin(t), 0, -Math.cos(t)];
    const p = on(30.6, v);
    // The month in which the certificate ends is the month the next begins.
    const drop = 2.2;
    const text = String(v === 0 ? cfg.span : v);
    // Underlined, as on real dials: upside down it would read as a 9.
    if (text === '6') dial += line(c, [[p[0] - u[0] * 1.5 + down[0] * 3.5, FACE_Y, p[2] - u[2] * 1.5 + down[2] * 3.5], [p[0] + u[0] * 1.5 + down[0] * 3.5, FACE_Y, p[2] + u[2] * 1.5 + down[2] * 3.5]], { w: 1.1, cap: 'butt' });
    dial += planeText(c, [p[0] + down[0] * drop, p[1], p[2] + down[2] * drop], u, down, text, {
      size: 6.2,
      anchor: 'middle',
      family: 'cond',
      weight: 650,
    });
  }
  const pin = (at: number): V3[] => [on(37.6, at, -1.3), on(R_PIN - 1.4, at, -2.5), on(R_PIN, at, -1.2), on(R_PIN, at, 1.2), on(R_PIN - 1.4, at, 2.5), on(37.6, at, 1.3)];
  const turn = `rotate(${f2(rest * deg)} ${f2(hx)} ${f2(hy)})`;
  S.add(4, `<g data-wheel transform="${turn}">${dial}</g>`);
  S.add(4.1, `<g transform="translate(1.3 1.9)"><g data-wheel transform="${turn}">${cfg.events.map((e) => flat(c, pin(e.at), '#1d2129', { opacity: 0.22 })).join('')}</g></g>`);
  S.add(4.2, `<g data-wheel transform="${turn}">${cfg.events.map((e) => flat(c, pin(e.at), lit.lit[0], { stroke: lit.litLine, w: 0.9 })).join('')}</g>`);
  S.add(5, draw(c, lathe([CX, FACE_Y, CZ], toward, [[0, 9], [1.6, 9], [2.4, 8.2, 1], [2.4, 0]]), { w: 0.8 }));
  S.add(5.1, `<g data-wheel transform="${turn}">${screw(c, front([CX, FACE_Y - 2.4, CZ]), 0, 0, 0, 3.4, true, 0.4)}</g>`);

  /* ---- Windows ------------------------------------------------------------- */
  const n = cfg.events.length;
  const pitch = n > 2 ? 26 : 32;
  const drop = c.s * WIN.h;
  cfg.events.forEach((e, i) => {
    const z = CZ + ((n - 1) / 2 - i) * pitch;
    const outer = roundRect(WIN.x - 3, z - WIN.h / 2 - 3, WIN.w + 6, WIN.h + 6, 2.4);
    S.add(6, `<path d="${pathOf(c, outer.map(([x, q]) => [x + 1.4, 0, q - 1.7] as V3))}" fill="#1d2129" fill-opacity=".15" filter="url(#${id}-soft-s)"/>`);
    S.add(6.1, draw(c, prism(plate, outer, 0, 2.2, { bevel: 0.6 }), { w: 0.8 }));
    const open = roundRect(WIN.x, z - WIN.h / 2, WIN.w, WIN.h, 1).map(([x, q]) => [x, -2.2, q] as V3);
    const card = (dz: number, fill: string, text: string, color: string) =>
      flat(c, ([[WIN.x, dz - WIN.h / 2], [WIN.x + WIN.w, dz - WIN.h / 2], [WIN.x + WIN.w, dz + WIN.h / 2], [WIN.x, dz + WIN.h / 2]] as V2[]).map(([x, q]) => [x, -2.2, z + q] as V3), fill) +
      planeText(c, [WIN.x + WIN.w / 2, -2.2, z + dz - 2.9], [1, 0, 0], [0, 0, -1], text, { size: 8.2, anchor: 'middle', family: 'cond', weight: 700, color });
    const down = rest >= e.at;
    S.add(
      6.2,
      `<clipPath id="${id}-w${i}"><path d="${pathOf(c, open)}"/></clipPath><g clip-path="url(#${id}-w${i})">` +
        `<g data-card="${i}" transform="translate(0 ${down ? f2(drop) : 0})">${card(0, '#e3e6eb', String(e.at), '#595c63')}${card(WIN.h, lit.litLine, e.card, '#ffffff')}` +
        `${line(c, [[WIN.x, -2.2, z + WIN.h / 2], [WIN.x + WIN.w, -2.2, z + WIN.h / 2]], { w: 0.8 })}</g>` +
        `${flat(c, ([[WIN.x, WIN.h / 2 - 1.8], [WIN.x + WIN.w, WIN.h / 2 - 1.8], [WIN.x + WIN.w, WIN.h / 2], [WIN.x, WIN.h / 2]] as V2[]).map(([x, q]) => [x, -2.2, z + q] as V3), '#1d2129', { opacity: 0.18 })}</g>`,
    );
    S.add(6.3, flat(c, open, 'none', { stroke: INK.line, w: 0.7 }));
  });

  /* ---- Pawl ---------------------------------------------------------------- */
  S.add(7, draw(c, cylinder([PIVOT[0], 0, PIVOT[1]], toward, 3.6, 6.6, { bevel: 0.3 }), { w: 0.7 }));
  S.add(7.1, `<g data-pawl>${pawlSvg(c, pawlAt(cfg.events.map((e) => e.at), cfg.span, rest))}</g>`);

  const defs = `<defs><filter id="${id}-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f2(c.s * 1.7)}"/></filter><filter id="${id}-soft-s" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="${f2(c.s * 0.7)}"/></filter></defs>`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    hub: [hx, hy],
    drop,
  };
}
