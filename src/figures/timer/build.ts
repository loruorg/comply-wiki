/**
 * The deadline clock: a panel-mounted elapsed-time instrument of the kind a
 * crew starts when a non-normal procedure begins. The dial is graduated in the
 * regulation's own unit, the red radial is the legal deadline, an amber arc
 * marks a range worth watching, and a two-drum counter shows elapsed time.
 *
 * Drawn in a front elevation with depth (oblique, receding up and to the
 * right), so the dial is true and the hand turns as a plain rotation.
 */
import {
  type Camera,
  type V3,
  INK,
  SECTION_LIT,
  Scene,
  circlePlan,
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
  radialTicks,
  shift as shiftOf,
  hull2,
  pathOf2,
  ringPts,
  roundRect,
  screw,
  setDetail,
} from '../kit/geo';
import type { SectionKey } from '@/data/types';

export interface TimerCfg {
  /** Full scale of the dial, in units. */
  span: number;
  /** The deadline: a red radial line. */
  limit: number;
  unit: 'h' | 'd';
  minorEvery: number;
  midEvery: number;
  majorEvery: number;
  /** Optional amber range, e.g. common contractual windows. */
  caution?: [number, number];
  /** Optional first deadline that can be extended: an amber radial. */
  soft?: number;
  /** Engraved on the placard under the instrument. */
  placard: string;
  section: SectionKey;
}

export const W = 640;
export const H = 430;

const ZC = 12; // instrument centre height
const FLANGE = 41; // half size of the square mounting flange
const R_OPEN = 33.5; // bezel opening
const R_BEZEL = 39.5;
const DIAL_Y = -4.5; // dial plane (y toward the viewer is negative)
const HAND_Y = -5.6;
const FRONT_Y = -10.5; // bezel front face
const KNOB: [number, number] = [35.5, ZC - 35.5];
const PW = 104; // half width of the panel
const BTN: [number, number] = [-72, ZC + 4];
const LAMP: [number, number] = [72, ZC + 4];

export function camera(): Camera {
  const base = oblique(36, 0.42);
  const pts: V3[] = [
    [-PW, 0, -62],
    [PW, 0, -62],
    [PW, 8, 72],
    [-PW, 8, 72],
    [PW, 8, -62],
    [KNOB[0], -17, KNOB[1] - 8],
  ];
  return fit(base, pts, W, H, [26, 22, 22, 22]);
}

/** Angle of a value on the dial, radians clockwise from twelve o'clock. */
export const angleOf = (cfg: TimerCfg, v: number): number => (v / cfg.span) * Math.PI * 2;

/** Point on the dial plane at radius r and dial value v. */
function onDial(cfg: TimerCfg, r: number, v: number, y = DIAL_Y): V3 {
  const t = angleOf(cfg, v);
  return [Math.sin(t) * r, y, ZC + Math.cos(t) * r];
}

export function hub(c: Camera): [number, number] {
  return project(c, [0, HAND_Y, ZC]);
}

export function knobCentre(c: Camera): [number, number] {
  return project(c, [KNOB[0], -17, KNOB[1]]);
}

/** The knurl on the setting knob, redrawn by the page script as it turns. */
export function knobKnurl(c: Camera, phase: number): string {
  return knurl(c, [KNOB[0], -8.8, KNOB[1]], [0, -1, 0], 6.6, 0.6, 7.2, 40, { phase, hint: [0, 0, 1] });
}

export function buildTimer(cfg: TimerCfg, rest: number): { svg: string; hub: [number, number]; knob: [number, number]; btn: [number, number] } {
  const c = camera();
  setDetail(c.s);
  const lit = { ...INK, ...SECTION_LIT[cfg.section]! };
  const warn = '#ac0311';
  const caution = '#a85d00';
  const S = new Scene();
  const toward: V3 = [0, -1, 0];
  const front = (o: V3) => frameAlong(o, toward, [0, 0, 1]);

  /* ---- Panel ----------------------------------------------------------- */
  // A section of instrument panel, 8 mm plate, front face at y = 0.
  const panelF = { o: [0, 8, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: [0, -1, 0] as V3 };
  S.add(0, draw(c, prism(panelF, roundRect(-PW, -62, PW * 2, 134, 5), 0, 8, { bevel: 1.4, paint: 'tint' }), { w: 0.9 }));
  // Dzus fasteners at the corners: a slotted quarter-turn head in a shallow cup.
  for (const [x, z] of [
    [-PW + 9, -53],
    [PW - 9, -53],
    [-PW + 9, 63],
    [PW - 9, 63],
  ] as [number, number][]) {
    S.add(1, draw(c, cylinder([x, 0, z], toward, 3.6, 0.5, { segs: 28, paint: 'tint' }), { w: 0.6 }));
    S.add(1.1, screw(c, front([x, -0.5, z]), 0, 0, 0, 2.5, true, -0.9));
  }

  /* ---- Shadows the instrument throws on the panel ---------------------- */
  const shadowSq = roundRect(-FLANGE + 2.2, ZC - FLANGE - 2.4, FLANGE * 2, FLANGE * 2, 6).map(([x, z]) => [x, 0, z] as V3);
  S.add(2, `<path d="${pathOf(c, shadowSq)}" fill="#1d2129" fill-opacity=".16" filter="url(#tm-soft)"/>`);

  /* ---- Placard ---------------------------------------------------------- */
  const plateF = { o: [0, 0, 0] as V3, u: [1, 0, 0] as V3, w: [0, 0, 1] as V3, a: [0, -1, 0] as V3 };
  S.add(3, draw(c, prism(plateF, roundRect(-31, -48.5, 62, 12, 1.6), 0, 1, { bevel: 0.35 }), { w: 0.7 }));
  S.add(3.1, screw(c, front([-26.5, -1, -42.5]), 0, 0, 0, 1.25, true, 0.4));
  S.add(3.1, screw(c, front([26.5, -1, -42.5]), 0, 0, 0, 1.25, true, 1.2));
  S.add(
    3.2,
    planeText(c, [0, -1, -44.2], [1, 0, 0], [0, 0, -1], cfg.placard, {
      size: 4.1,
      anchor: 'middle',
      family: 'cond',
      weight: 650,
      tracking: 0.5,
      color: '#3a3f48',
    }),
  );

  /* ---- Start button and overrun lamp ---------------------------------- */
  // Both sit on small square mounting plates with two screws, either side of
  // the instrument. The button starts the clock; the lamp lights once the
  // deadline has passed.
  for (const [x, z] of [BTN, LAMP]) {
    S.add(3.5, `<path d="${pathOf(c, roundRect(x - 11 + 1.4, z - 11 - 1.6, 22, 22, 2.8).map(([p, q]) => [p, 0, q] as V3))}" fill="#1d2129" fill-opacity=".14" filter="url(#tm-soft-s)"/>`);
    S.add(3.6, draw(c, prism(plateF, roundRect(x - 11, z - 11, 22, 22, 2.8), 0, 1.6, { bevel: 0.45 }), { w: 0.75 }));
    S.add(3.7, screw(c, front([x - 7.6, -1.6, z + 7.6]), 0, 0, 0, 1.2, true, 0.3));
    S.add(3.7, screw(c, front([x + 7.6, -1.6, z - 7.6]), 0, 0, 0, 1.2, true, -0.7));
  }
  // Button: a collar and a domed cap that travels 1.2 mm when pressed.
  S.add(3.8, draw(c, cylinder([BTN[0], -1.6, BTN[1]], toward, 7.4, 2.6, { bevel: 0.55 }), { w: 0.75 }));
  S.add(3.85, flat(c, ringPts(front([BTN[0], 0, BTN[1]]), 5.75, 4.2, 48), '#4a4f58'));
  const cap = lathe([BTN[0], -4.2, BTN[1]], toward, [
    [0, 5.4],
    [3.6, 5.4],
    [4.5, 4.8, 1],
    [5.1, 3.5, 1],
    [5.4, 1.9, 1],
    [5.5, 0],
  ]);
  const press = shiftOf(c, [0, 1.2, 0]);
  // The cap is clipped to the opening swept toward the viewer, so when it is
  // pressed back into the collar the hidden part does not paint over the rim.
  const capClip = hull2([
    ...ringPts(front([BTN[0], 0, BTN[1]]), 5.75, 4.2, 48),
    ...ringPts(front([BTN[0], 0, BTN[1]]), 5.75, 11, 48),
  ].map((p) => project(c, p)));
  S.add(
    3.9,
    `<clipPath id="tm-cap-${cfg.section}-${cfg.limit}"><path d="${pathOf2(capClip)}"/></clipPath><g clip-path="url(#tm-cap-${cfg.section}-${cfg.limit})"><g data-btn data-press="${f2(press[0])} ${f2(press[1])}">${draw(c, cap, { w: 0.8 })}</g></g>`,
  );
  // Lamp: hex nut, housing and lens. The lit lens is a second drawing that
  // fades in over the unlit one.
  const nut = prism(front([LAMP[0], 0, LAMP[1]]), circlePlan(0, 0, 7.6, 6, Math.PI / 6), 1.6, 3.9, { bevel: 0.4 });
  S.add(3.8, draw(c, nut, { w: 0.75 }));
  S.add(3.85, draw(c, cylinder([LAMP[0], -3.9, LAMP[1]], toward, 5.7, 2.7, { bevel: 0.4 }), { w: 0.75 }));
  const lens = lathe([LAMP[0], -6.6, LAMP[1]], toward, [
    [0, 4.7],
    [0.7, 4.7],
    [2.0, 4.1, 1],
    [2.9, 3.0, 1],
    [3.5, 1.6, 1],
    [3.7, 0],
  ]);
  const off = { ...INK, ramp: ['#d6b8bb', '#efe2e3', '#fbf6f6'] as [string, string, string] };
  const on = { ...INK, ramp: ['#9e0a14', '#e0414a', '#ffd9d6'] as [string, string, string], line: '#7a0610' };
  const lampP = project(c, [LAMP[0], -8.5, LAMP[1]]);
  S.add(3.9, draw(c, lens, { ink: off, w: 0.75 }));
  S.add(
    3.95,
    `<g data-lamp opacity="${rest >= cfg.limit ? 1 : 0}"><circle cx="${f1(lampP[0])}" cy="${f1(lampP[1])}" r="${f1(c.s * 8.5)}" fill="#e0414a" fill-opacity=".22" filter="url(#tm-soft)"/>${draw(c, lens, { ink: on, w: 0.75 })}</g>`,
  );

  /* ---- Flange --------------------------------------------------------- */
  S.add(4, draw(c, prism(plateF, roundRect(-FLANGE, ZC - FLANGE, FLANGE * 2, FLANGE * 2, 6), 0, 3, { bevel: 0.9 }), { w: 0.85 }));
  for (const [x, z] of [
    [-FLANGE + 5.5, ZC + FLANGE - 5.5],
    [FLANGE - 5.5, ZC + FLANGE - 5.5],
    [-FLANGE + 5.5, ZC - FLANGE + 5.5],
  ] as [number, number][]) {
    S.add(4.1, screw(c, front([x, -3, z]), 0, 0, 0, 1.9, true, x < 0 ? 0.5 : -0.4));
  }
  // Shadow of the bezel on the flange.
  const bezelShadow = circlePlan(2, ZC - 2.2, R_BEZEL, 64).map(([x, z]) => [x, -3, z] as V3);
  S.add(4.5, `<path d="${pathOf(c, bezelShadow)}" fill="#1d2129" fill-opacity=".18" filter="url(#tm-soft)"/>`);

  /* ---- Dial ------------------------------------------------------------- */
  S.add(5, draw(c, cylinder([0, DIAL_Y + 0.6, ZC], toward, R_OPEN + 0.6, 0.6, { paint: 'paper' }), { w: 0.6, noOutline: true }));
  const dialF = front([0, 0, ZC]);
  const dz = -DIAL_Y; // frame height of the dial plane along -y
  // Graduation rings.
  S.add(5.1, line(c, ringPts(dialF, 31.2, dz), { w: 0.55, color: INK.line }));
  S.add(5.1, line(c, ringPts(dialF, 25.6, dz), { w: 0.4, color: INK.faint }));
  // Overrun band from the deadline to full scale, and the amber range.
  const band = (v0: number, v1: number, r0: number, r1: number): V3[] => {
    const n = Math.max(6, Math.ceil(((v1 - v0) / cfg.span) * 120));
    const outer: V3[] = [];
    const inner: V3[] = [];
    for (let i = 0; i <= n; i++) {
      const v = v0 + ((v1 - v0) * i) / n;
      outer.push(onDial(cfg, r1, v));
      inner.push(onDial(cfg, r0, v));
    }
    return [...outer, ...inner.reverse()];
  };
  S.add(5.2, flat(c, band(cfg.limit, cfg.span, 29.4, 31.2), warn, { opacity: 0.16 }));
  if (cfg.caution) S.add(5.2, flat(c, band(cfg.caution[0], cfg.caution[1], 29.4, 31.2), caution, { opacity: 0.85 }));
  // Ticks, clockwise from twelve.
  const minor: V3[][] = [];
  const mid: V3[][] = [];
  const major: V3[][] = [];
  for (let v = 0; v < cfg.span - 1e-9; v += cfg.minorEvery) {
    const isMajor = Math.abs(v % cfg.majorEvery) < 1e-9;
    const isMid = !isMajor && Math.abs(v % cfg.midEvery) < 1e-9;
    const r1 = isMajor ? 26.4 : isMid ? 27.6 : 29.0;
    (isMajor ? major : isMid ? mid : minor).push([onDial(cfg, 31.2, v), onDial(cfg, r1, v)]);
  }
  S.add(5.3, lines(c, minor, { w: 0.5 }));
  S.add(5.3, lines(c, mid, { w: 0.8 }));
  S.add(5.3, lines(c, major, { w: 1.25, cap: 'butt' }));
  // The deadline itself: a heavy red radial from the inner ring to the rim.
  S.add(5.4, line(c, [onDial(cfg, 24.4, cfg.limit), onDial(cfg, 31.2, cfg.limit)], { w: 2.2, color: warn, cap: 'butt' }));
  if (cfg.soft !== undefined) S.add(5.4, line(c, [[...onDial(cfg, 24.4, cfg.soft)], onDial(cfg, 31.2, cfg.soft)], { w: 2.0, color: caution, cap: 'butt' }));
  // Numerals.
  for (let v = 0; v < cfg.span - 1e-9; v += cfg.majorEvery) {
    const p = onDial(cfg, 21.2, v);
    S.add(
      5.5,
      planeText(c, [p[0], p[1], p[2] - 1.85], [1, 0, 0], [0, 0, -1], String(v), {
        size: 5.4,
        anchor: 'middle',
        family: 'cond',
        weight: v === cfg.limit ? 700 : 600,
        color: v === cfg.limit ? warn : INK.line,
      }),
    );
  }
  // Unit, set small on the dial the way instruments print theirs.
  S.add(
    5.5,
    planeText(c, [0, DIAL_Y, ZC + 10.4], [1, 0, 0], [0, 0, -1], cfg.unit === 'h' ? 'HOURS' : 'DAYS', {
      size: 3.1,
      anchor: 'middle',
      family: 'sans',
      weight: 600,
      tracking: 0.7,
      color: '#4c5057',
    }),
  );

  /* ---- Counter window ----------------------------------------------------
     Two drums behind a slot in the dial. The page script rolls them. */
  const cw = { x: -7.6, z: ZC - 16.8, w: 15.2, h: 7.2 };
  const slot = roundRect(cw.x, cw.z, cw.w, cw.h, 0.8).map(([x, z]) => [x, DIAL_Y, z] as V3);
  S.add(5.6, flat(c, slot, '#2a2e36'));
  // Drum faces: banded to read as cylinders turning about x.
  const drumBands = (x0: number, x1: number) => {
    const bands: [number, number, string][] = [
      [0, 0.16, '#c9cdd4'],
      [0.16, 0.32, '#eceef1'],
      [0.32, 0.68, '#ffffff'],
      [0.68, 0.84, '#e4e7eb'],
      [0.84, 1, '#bfc4cc'],
    ];
    return bands
      .map(([a, b, col]) => {
        const z0 = cw.z + 0.7 + (cw.h - 1.4) * (1 - b);
        const z1 = cw.z + 0.7 + (cw.h - 1.4) * (1 - a);
        return flat(c, [
          [x0, DIAL_Y + 1.2, z0],
          [x1, DIAL_Y + 1.2, z0],
          [x1, DIAL_Y + 1.2, z1],
          [x0, DIAL_Y + 1.2, z1],
        ], col);
      })
      .join('');
  };
  const clipPts = roundRect(cw.x + 0.6, cw.z + 0.6, cw.w - 1.2, cw.h - 1.2, 0.5).map(([x, z]) => [x, DIAL_Y, z] as V3);
  const drumW = (cw.w - 1.2 - 0.6) / 2;
  const d0 = cw.x + 0.6;
  const d1 = d0 + drumW + 0.6;
  // Digit columns: each holds the current digit and the next one below it, so
  // the script can roll the column by a fraction of a digit pitch.
  const digitCol = (x: number, name: string) => {
    const base = [x + drumW / 2, DIAL_Y + 1.2, cw.z + cw.h / 2 - 1.75] as V3;
    const below = [base[0], base[1], base[2] - (cw.h - 1.4)] as V3;
    const above = [base[0], base[1], base[2] + (cw.h - 1.4)] as V3;
    const t = (p: V3, d: string, attr: string) =>
      planeText(c, p, [1, 0, 0], [0, 0, -1], d, { size: 5, anchor: 'middle', family: 'mono', weight: 600, color: INK.line, attrs: attr });
    const v = name === 'ones' ? Math.floor(rest) % 10 : Math.floor(rest / 10) % 10;
    return `<g data-drum="${name}">${t(above, String((v + 9) % 10), 'data-d="-1"')}${t(base, String(v), 'data-d="0"')}${t(below, String((v + 1) % 10), 'data-d="1"')}</g>`;
  };
  S.add(
    5.7,
    `<clipPath id="tm-win-${cfg.section}-${cfg.limit}"><path d="${pathOf(c, clipPts)}"/></clipPath><g clip-path="url(#tm-win-${cfg.section}-${cfg.limit})">${drumBands(d0, d0 + drumW)}${drumBands(d1, d1 + drumW)}${digitCol(d0, 'tens')}${digitCol(d1, 'ones')}</g>`,
  );
  S.add(5.8, flat(c, slot, 'none', { stroke: INK.line, w: 0.6 }));
  S.add(5.8, line(c, [[d0 + drumW + 0.3, DIAL_Y, cw.z + 0.6], [d0 + drumW + 0.3, DIAL_Y, cw.z + cw.h - 0.6]], { w: 0.6, color: '#2a2e36' }));

  /* ---- Hand ---------------------------------------------------------------
     Built pointing at zero; the page script rotates it about the hub. Its
     shadow is a separate group so the offset stays toward the lower right. */
  const handPts = (y: number): V3[] => [
    [-1.5, y, ZC - 8.5],
    [-1.2, y, ZC + 2],
    [-0.38, y, ZC + 29.2],
    [0, y, ZC + 30.4],
    [0.38, y, ZC + 29.2],
    [1.2, y, ZC + 2],
    [1.5, y, ZC - 8.5],
  ];
  const [hx, hy] = project(c, [0, HAND_Y, ZC]);
  const restRot = `rotate(${f2((rest / cfg.span) * 360)} ${f2(hx)} ${f2(hy)})`;
  const tail = ringPts(front([0, 0, ZC - 7.4]), 2.6, -HAND_Y, 24);
  S.add(
    6,
    `<g data-hand-shadow transform="translate(1.6 2.1)"><g data-rot transform="${restRot}"><path d="${pathOf(c, handPts(DIAL_Y))}${pathOf(c, ringPts(front([0, 0, ZC - 7.4]), 2.6, -DIAL_Y, 24))}" fill="#1d2129" fill-opacity=".2" filter="url(#tm-soft-s)"/></g></g>`,
  );
  S.add(
    6.1,
    `<g data-hand transform="${restRot}"><path d="${pathOf(c, handPts(HAND_Y))}" fill="${lit.lit[1]}" stroke="${lit.litLine}" stroke-width=".8" stroke-linejoin="round"/>` +
      `<path d="${pathOf(c, [[0, HAND_Y, ZC + 3], [0, HAND_Y, ZC + 27.6]])}" stroke="${lit.litLine}" stroke-width=".5" stroke-opacity=".7"/>` +
      `<path d="${pathOf(c, tail)}" fill="${lit.lit[1]}" stroke="${lit.litLine}" stroke-width=".7"/></g>`,
  );
  // Hub: a turned boss and cap on top of the hand.
  S.add(6.2, draw(c, lathe([0, HAND_Y, ZC], toward, [[0, 3.3], [1.1, 3.3], [1.6, 2.6, 1], [1.9, 1.4, 1], [2.0, 0]]), { lit: true, ink: lit, w: 0.7 }));

  /* ---- Crystal highlight -------------------------------------------------- */
  const glare = (r: number, a0: number, a1: number) => ringPts(front([0, 0, ZC]), r, -FRONT_Y + 1.2, 80, a0, a1);
  S.add(
    6.5,
    `<path d="${pathOf(c, [...glare(31.6, 1.95, 2.75), ...glare(28.4, 1.95, 2.75).reverse()])}" fill="#ffffff" fill-opacity=".55"/>`,
  );

  /* ---- Bezel ----------------------------------------------------------- */
  // Inner wall of the opening: seen on the lower left, drawn over the dial
  // edge but under the bezel face.
  S.add(7, draw(c, lathe([0, -3, ZC], toward, [[-FRONT_Y - 3, R_OPEN], [-DIAL_Y - 3, R_OPEN]], { caps: false }), { w: 0.6, noOutline: true }));
  // Profile runs back to front along the outside, then inward across the
  // face, which is the winding that keeps every face normal pointing out.
  const bezel = lathe([0, -3, ZC], toward, [
    [0, R_BEZEL],
    [-FRONT_Y - 3 - 2.1, R_BEZEL],
    [-FRONT_Y - 3 - 1.4, R_BEZEL - 0.4, 1],
    [-FRONT_Y - 3 - 0.5, R_BEZEL - 1.6, 1],
    [-FRONT_Y - 3, R_OPEN + 2.2, 1],
    [-FRONT_Y - 3, R_OPEN],
  ], { caps: false });
  S.add(
    7.1,
    draw(c, bezel, {
      w: 0.9,
      inner: knurl(c, [0, -3.4, ZC], toward, R_BEZEL, 0.2, -FRONT_Y - 3 - 2.6, 120, { hint: [0, 0, 1] }),
    }),
  );
  // A lubber mark on the bezel at twelve, the fixed reference the dial reads against.
  S.add(7.2, line(c, [[0, FRONT_Y, ZC + R_OPEN + 0.6], [0, FRONT_Y, ZC + R_OPEN + 2.0]], { w: 1.4, cap: 'butt' }));

  /* ---- Setting knob -------------------------------------------------------- */
  const [kx, kz] = KNOB;
  S.add(8, draw(c, cylinder([kx, -3, kz], toward, 4.6, 1.4, { bevel: 0.3 }), { w: 0.7 }));
  S.add(8.1, draw(c, cylinder([kx, -4.4, kz], toward, 2.2, 4.6), { w: 0.6 }));
  const knob = lathe([kx, -8.8, kz], toward, [
    [0, 5.6],
    [0.6, 6.6, 1],
    [7.2, 6.6],
    [7.9, 5.8, 1],
    [8.2, 4.2],
    [8.2, 0],
  ]);
  const kdeg = (rest / cfg.span) * 720;
  S.add(8.2, draw(c, knob, { w: 0.85, inner: `<g data-knurl>${knobKnurl(c, -kdeg * (Math.PI / 180))}</g>` }));
  const [kcx, kcy] = knobCentre(c);
  const idx = project(c, [kx, -17, kz + 3.4]);
  const idx0 = project(c, [kx, -17, kz + 0.9]);
  S.add(8.3, `<g data-knob-index transform="rotate(${f2(kdeg)} ${f2(kcx)} ${f2(kcy)})"><path d="M${f1(idx0[0])} ${f1(idx0[1])}L${f1(idx[0])} ${f1(idx[1])}" stroke="${INK.line}" stroke-width="1.1" stroke-linecap="round"/></g>`);
  S.add(8.3, flat(c, ringPts(front([kx, 0, kz]), 1.0, 17, 14), INK.ramp[1], { stroke: INK.line, w: 0.45 }));

  const defs = `<defs><filter id="tm-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f2(c.s * 1.6)}"/></filter><filter id="tm-soft-s" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="${f2(c.s * 0.45)}"/></filter></defs>`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" focusable="false">${defs}${S.svg()}</svg>`,
    hub: [hx, hy],
    knob: [kcx, kcy],
    btn: project(c, [BTN[0], -8, BTN[1]]),
  };
}

export const DRUM_PITCH = (c: Camera): number => c.s * (7.2 - 1.4);
export { radialTicks };
