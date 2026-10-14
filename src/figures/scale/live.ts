import { announcer, bounce, ease, run, spring, svgPoint } from '../kit/live';
import {
  LIMIT,
  MAX,
  PER,
  TH_HI,
  TH_LO,
  baseBox,
  bobShift,
  camera,
  crankSvg,
  flagSvg,
  linkSvg,
  panBox,
  panMove,
  pointerSvg,
  thetaOf,
  valueOf,
  type Box,
} from './build';
import { shift } from '../kit/geo';

interface Cfg {
  rest: number;
  uid: string;
}

type Phase = 'off' | 'wait' | 'fall' | 'on' | 'lift';

interface Letter {
  st: Phase;
  /** Seconds into the current phase (negative while waiting its turn). */
  t: number;
  /** Height above its place in the stack, mm, and opacity. */
  h: number;
  o: number;
  /** Where the current phase started from. */
  h0: number;
  o0: number;
}

const FALL_MM = 18;
const T_FALL = 0.3;
const T_LIFT = 0.28;
const STAGGER_IN = 0.09;
const STAGGER_OUT = 0.05;
const KICK = 0.2; // rad/s the crank picks up when a letter lands
const TOUR_TOP = 12;

const fmt = (n: number) => n.toLocaleString('en-US');

export function mountScale(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as Cfg;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const crankG = root.querySelector<SVGGElement>('[data-crank]');
  const pointerG = root.querySelector<SVGGElement>('[data-pointer]');
  const linkG = root.querySelector<SVGGElement>('[data-link]');
  const flagG = root.querySelector<SVGGElement>('[data-flag]');
  const bobG = root.querySelector<SVGGElement>('[data-bob]');
  const stemG = root.querySelector<SVGGElement>('[data-stem]');
  const panG = root.querySelector<SVGGElement>('[data-pan]');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  if (!stage || !svg || !crankG || !pointerG || !linkG || !flagG || !bobG || !stemG || !panG) return;
  const envG = Array.from({ length: MAX }, (_, i) => panG.querySelector<SVGGElement>(`[data-env="${i}"]`)!);

  const c = camera();
  const perMm = shift(c, [0, 0, 1]);
  const say = announcer(root);
  const base = baseBox(c);

  let want = cfg.rest;
  const letters: Letter[] = Array.from({ length: MAX }, (_, i) => {
    const on = i < cfg.rest;
    return { st: on ? 'on' : 'off', t: 0, h: on ? 0 : FALL_MM, o: on ? 1 : 0, h0: 0, o0: 0 };
  });
  const th = spring(thetaOf(cfg.rest * PER));
  let tripped = cfg.rest >= LIMIT;
  const flag = spring(tripped ? 1 : 0);
  let lastTh = NaN;
  let lastFlag = NaN;
  let shownLoad = -1;

  const landed = () => letters.filter((l) => l.st === 'on').length;
  const sayText = (n: number) => `${fmt(n * PER)} households. ${n >= LIMIT ? 'The CCPA applies.' : 'Under the 100,000 threshold.'}`;

  /** Starts letters falling or lifting so the pan ends up holding `n`. */
  function setWant(n: number) {
    want = Math.max(0, Math.min(MAX, n));
    let d = 0;
    for (let i = 0; i < MAX; i++) {
      const l = letters[i]!;
      if (i < want && (l.st === 'off' || l.st === 'lift')) {
        l.h0 = l.st === 'lift' ? l.h : FALL_MM;
        l.o0 = l.st === 'lift' ? l.o : 0;
        l.st = 'wait';
        l.t = -d;
        d += STAGGER_IN;
      }
    }
    d = 0;
    for (let i = MAX - 1; i >= 0; i--) {
      const l = letters[i]!;
      if (i >= want && (l.st === 'on' || l.st === 'fall' || l.st === 'wait')) {
        if (l.st === 'wait') {
          l.st = 'off';
          continue;
        }
        l.h0 = l.h;
        l.o0 = l.o;
        l.st = 'lift';
        l.t = -d;
        d += STAGGER_OUT;
      }
    }
    runner.kick();
  }

  function step(l: Letter, dt: number, calm: boolean): boolean {
    if (calm) {
      if (l.st === 'wait' || l.st === 'fall') l.st = 'on';
      if (l.st === 'lift') l.st = 'off';
      l.h = l.st === 'on' ? 0 : FALL_MM;
      l.o = l.st === 'on' ? 1 : 0;
      return false;
    }
    if (l.st === 'wait') {
      l.t += dt;
      if (l.t >= 0) l.st = 'fall';
      else return true;
    }
    if (l.st === 'fall') {
      l.t += dt;
      const u = Math.min(1, l.t / T_FALL);
      // Falling under gravity: slow at first, fastest as it lands.
      l.h = l.h0 * (1 - u * u);
      l.o = l.o0 + (1 - l.o0) * Math.min(1, u / 0.4);
      if (u >= 1) {
        l.st = 'on';
        l.h = 0;
        l.o = 1;
        th.v += KICK;
      }
      return true;
    }
    if (l.st === 'lift') {
      l.t += dt;
      if (l.t < 0) return true;
      const u = Math.min(1, l.t / T_LIFT);
      const k = 1 - (1 - u) * (1 - u);
      l.h = l.h0 + (FALL_MM - l.h0) * k;
      l.o = l.o0 * (1 - ease(u));
      if (u >= 1) {
        l.st = 'off';
        l.h = FALL_MM;
        l.o = 0;
      }
      return true;
    }
    return false;
  }

  function paint() {
    if (!(Math.abs(th.x - lastTh) <= 2e-5)) {
      lastTh = th.x;
      crankG!.innerHTML = crankSvg(c, th.x);
      linkG!.innerHTML = linkSvg(c, th.x);
      pointerG!.innerHTML = pointerSvg(c, th.x, cfg.uid);
      const b = bobShift(c, th.x);
      bobG!.setAttribute('transform', `translate(${b[0].toFixed(2)} ${b[1].toFixed(2)})`);
      const m = shift(c, panMove(th.x));
      const t = `translate(${m[0].toFixed(2)} ${m[1].toFixed(2)})`;
      stemG!.setAttribute('transform', t);
      panG!.setAttribute('transform', t);
    }
    if (!(Math.abs(flag.x - lastFlag) <= 1e-4)) {
      lastFlag = flag.x;
      flagG!.innerHTML = flagSvg(c, flag.x);
    }
    letters.forEach((l, i) => {
      const g = envG[i];
      if (!g) return;
      const seen = l.o > 0.002;
      g.setAttribute('visibility', seen ? 'visible' : 'hidden');
      g.setAttribute('opacity', l.o.toFixed(3));
      g.setAttribute('transform', l.h > 0.01 ? `translate(${(perMm[0] * l.h).toFixed(2)} ${(perMm[1] * l.h).toFixed(2)})` : '');
    });
    const n = landed();
    if (n !== shownLoad) {
      shownLoad = n;
      const v = n * PER;
      if (readout) readout.textContent = `${fmt(v)} households · ${n >= LIMIT ? 'CCPA applies' : 'under the threshold'}`;
      stage!.setAttribute('aria-valuenow', String(v));
      stage!.setAttribute('aria-valuetext', sayText(n));
    }
  }

  function frame(dt: number, calm: boolean): boolean {
    let moving = false;
    for (const l of letters) moving = step(l, dt, calm) || moving;
    const target = thetaOf(landed() * PER);
    // A balance, not a servo: light damping, so it rocks once and settles.
    moving = bounce(th, target, dt, 70, 10, calm) || moving;
    // The stop pins either side of the scale.
    if (th.x < TH_LO) {
      th.x = TH_LO;
      if (th.v < 0) th.v = -th.v * 0.3;
    } else if (th.x > TH_HI) {
      th.x = TH_HI;
      if (th.v > 0) th.v = -th.v * 0.3;
    }
    const v = valueOf(th.x);
    if (v >= LIMIT * PER - 500) tripped = true;
    else if (v < LIMIT * PER - 4000) tripped = false;
    moving = bounce(flag, tripped ? 1 : 0, dt, tripped ? 150 : 90, tripped ? 8 : 14, calm) || moving;
    paint();
    return moving;
  }

  // Tour: letters go on one at a time past the threshold, hold, then the pan is cleared.
  let phase: 'add' | 'hold' | 'clear' | 'rest' = 'add';
  let phaseT = 0;
  function tour(_t: number, dt: number) {
    phaseT += dt;
    if (phase === 'add') {
      if (want >= TOUR_TOP) {
        phase = 'hold';
        phaseT = 0;
      } else if (phaseT >= 0.62) {
        phaseT = 0;
        setWant(want + 1);
      }
    } else if (phase === 'hold' && phaseT >= 2.6) {
      phase = 'clear';
      phaseT = 0;
      setWant(0);
    } else if (phase === 'clear' && phaseT >= 1.5) {
      phase = 'rest';
      phaseT = 0;
    } else if (phase === 'rest' && phaseT >= 0.8) {
      phase = 'add';
      phaseT = 0.62;
    }
  }

  const runner = run(root, { frame, tour });

  function user(n: number) {
    phase = 'add';
    phaseT = 0;
    setWant(n);
    runner.interact();
    say(sayText(want));
  }

  /* ---- Pointer -------------------------------------------------------------- */
  const cssPerUnit = () => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  // Tap targets are at least 44 css px in each direction, however small the drawing.
  const hit = (b: Box, p: [number, number], d: [number, number] = [0, 0]): boolean => {
    const k = cssPerUnit();
    const need = 44 / k;
    const padX = Math.max(4 / k, (need - (b.x1 - b.x0)) / 2);
    const padY = Math.max(4 / k, (need - (b.y1 - b.y0)) / 2);
    return p[0] >= b.x0 + d[0] - padX && p[0] <= b.x1 + d[0] + padX && p[1] >= b.y0 + d[1] - padY && p[1] <= b.y1 + d[1] + padY;
  };
  const onPan = (p: [number, number]) => hit(panBox(c, landed()), p, shift(c, panMove(th.x)));
  const onBase = (p: [number, number]) => hit(base, p);

  let press: { id: number; x: number; y: number; from: number; drag: boolean } | null = null;
  const STEP_PX = 24;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, from: want, drag: false };
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      /* a synthetic or already released pointer */
    }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!press || press.id !== e.pointerId) {
      if (e.pointerType === 'mouse') {
        const p = svgPoint(svg, e);
        stage.style.cursor = onPan(p) || onBase(p) ? 'pointer' : 'ns-resize';
      }
      return;
    }
    const dx = e.clientX - press.x;
    const dy = e.clientY - press.y;
    if (!press.drag && Math.hypot(dx, dy) < 7) return;
    press.drag = true;
    // Up adds letters, down takes them off. Touch scrolls on vertical drags,
    // so a sideways drag works too: right adds.
    const d = Math.abs(dx) > Math.abs(dy) ? dx : -dy;
    const n = Math.max(0, Math.min(MAX, press.from + Math.round(d / STEP_PX)));
    if (n !== want) {
      phase = 'add';
      phaseT = 0;
      setWant(n);
    }
    runner.interact();
  });
  const end = (e: PointerEvent, cancelled: boolean) => {
    if (!press || press.id !== e.pointerId) return;
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    const p = press;
    press = null;
    if (cancelled) return;
    if (p.drag) {
      say(sayText(want));
      return;
    }
    const pt = svgPoint(svg, e);
    if (onPan(pt)) user(want + 1);
    else if (onBase(pt)) user(want - 1);
  };
  stage.addEventListener('pointerup', (e) => end(e, false));
  stage.addEventListener('pointercancel', (e) => end(e, true));

  /* ---- Keys ------------------------------------------------------------------- */
  stage.addEventListener('keydown', (e) => {
    let n: number | null = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') n = want + 1;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') n = want - 1;
    else if (e.key === 'PageUp') n = want + 5;
    else if (e.key === 'PageDown') n = want - 5;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = MAX;
    if (n === null) return;
    e.preventDefault();
    user(n);
  });
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="scale"]').forEach(mountScale);
}
