import { announcer, ease, run, settle, spring, svgPoint } from '../kit/live';
import { camera, DRUM_PITCH, knobKnurl } from './build';

export interface TimerLive {
  span: number;
  limit: number;
  step: number;
  big: number;
  hub: [number, number];
  knob: [number, number];
  btn: [number, number];
  rest: number;
  /** Templates: {n} is replaced by a whole number of units. */
  elapsed: string;
  left: string;
  over: string;
  at: string;
  /** Spoken forms for assistive technology. */
  sayElapsed: string;
  sayLeft: string;
  sayOver: string;
  /** Optional first deadline that can be extended to `limit`. */
  soft?: number;
  leftSoft?: string;
  sayLeftSoft?: string;
}

// One day, not one days.
const fill = (t: string, n: number) => t.replaceAll('{n}', String(n)).replace(/(^|\D)1 (day|hour)s\b/g, '$11 $2');

export function mountTimer(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as TimerLive;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const hand = root.querySelector<SVGGElement>('[data-hand]');
  const shadow = root.querySelector<SVGGElement>('[data-hand-shadow] [data-rot]');
  const knurlG = root.querySelector<SVGGElement>('[data-knurl]');
  const index = root.querySelector<SVGGElement>('[data-knob-index]');
  const ones = root.querySelector<SVGGElement>('[data-drum="ones"]');
  const tens = root.querySelector<SVGGElement>('[data-drum="tens"]');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  const btn = root.querySelector<SVGGElement>('[data-btn]');
  const lamp = root.querySelector<SVGGElement>('[data-lamp]');
  if (!stage || !svg || !hand) return;
  const pressVec = (btn?.dataset.press ?? '0 0').split(' ').map(Number) as [number, number];

  const c = camera();
  const pitch = DRUM_PITCH(c);
  const say = announcer(root);
  const v = spring(cfg.rest);
  let target = cfg.rest;
  let shown = -1;
  let running = false;
  const press = spring(0);
  let pressT = 0;
  const glow = spring(cfg.rest >= cfg.limit ? 1 : 0);
  let knurlPhase = NaN;

  const phaseText = (n: number, spoken: boolean): string => {
    const soft = cfg.soft;
    if (soft !== undefined && n < soft) return fill(spoken ? cfg.sayLeft : cfg.left, soft - n);
    if (n < cfg.limit) {
      const t = soft !== undefined ? (spoken ? cfg.sayLeftSoft : cfg.leftSoft) : spoken ? cfg.sayLeft : cfg.left;
      return fill(t ?? cfg.left, cfg.limit - n);
    }
    if (n === cfg.limit) return cfg.at;
    return fill(spoken ? cfg.sayOver : cfg.over, n - cfg.limit);
  };
  const describe = (n: number) => `${fill(cfg.sayElapsed, n)}. ${phaseText(n, true)}.`;

  function setDrum(g: SVGGElement | null, value: number, roll: number) {
    if (!g) return;
    const d = ((Math.floor(value) % 10) + 10) % 10;
    const texts = g.querySelectorAll<SVGTextElement>('text');
    const digits = [(d + 9) % 10, d, (d + 1) % 10];
    texts.forEach((t, i) => {
      const want = String(digits[i]);
      if (t.textContent !== want) t.textContent = want;
    });
    g.setAttribute('transform', roll > 0 ? `translate(0 ${(-roll * pitch).toFixed(2)})` : '');
  }

  function paint() {
    const x = Math.max(0, Math.min(cfg.span, v.x));
    const deg = (x / cfg.span) * 360;
    const rot = `rotate(${deg.toFixed(2)} ${cfg.hub[0]} ${cfg.hub[1]})`;
    hand!.setAttribute('transform', rot);
    shadow?.setAttribute('transform', rot);

    // The knob makes two full turns across the scale.
    const kdeg = (x / cfg.span) * 720;
    index?.setAttribute('transform', `rotate(${kdeg.toFixed(2)} ${cfg.knob[0]} ${cfg.knob[1]})`);
    const phase = -kdeg * (Math.PI / 180);
    if (knurlG && Math.abs(phase - knurlPhase) > 0.004) {
      knurlPhase = phase;
      knurlG.innerHTML = knobKnurl(c, phase);
    }

    // Odometer: the ones drum rolls through the last part of each unit, and
    // the tens drum rolls with it on the way from 9 to 0.
    const shownValue = Math.min(x, 99.999);
    const frac = shownValue - Math.floor(shownValue);
    const roll = ease((frac - 0.8) / 0.2);
    const onesV = shownValue % 10;
    setDrum(ones, onesV, roll);
    setDrum(tens, Math.floor(shownValue / 10), onesV >= 9 ? roll : 0);

    if (btn) btn.setAttribute('transform', press.x > 0.001 ? `translate(${(pressVec[0] * press.x).toFixed(2)} ${(pressVec[1] * press.x).toFixed(2)})` : '');
    lamp?.setAttribute('opacity', glow.x.toFixed(3));

    const n = Math.floor(x + 0.02);
    if (n !== shown) {
      shown = n;
      if (readout) readout.textContent = `${fill(cfg.elapsed, n)} · ${phaseText(n, false)}`;
      stage!.setAttribute('aria-valuenow', String(n));
      stage!.setAttribute('aria-valuetext', describe(n));
    }
  }

  // Tour: wait at zero, run to the deadline, hold, overrun briefly, reset.
  const RUN = 7.5;
  const HOLD = 1.8;
  const OVER = 1.6;
  const CYCLE = 1.2 + RUN + HOLD + OVER + 1.4;
  const tourAt = (t: number) => {
    const k = t % CYCLE;
    if (k < 1.2) return 0;
    if (k < 1.2 + RUN) return cfg.limit * ease((k - 1.2) / RUN);
    if (k < 1.2 + RUN + HOLD) return cfg.limit;
    if (k < 1.2 + RUN + HOLD + OVER) return cfg.limit + (cfg.span - cfg.limit) * 0.55 * ease((k - 1.2 - RUN - HOLD) / OVER);
    return 0;
  };

  let tau = 0.16;
  // A pressed run moves at a pace that reaches the deadline in about eight
  // seconds, whatever the unit.
  const rate = cfg.limit / 8;
  const pushButton = () => {
    pressT = 0.16;
  };
  let lastTourV = -1;
  const runner = run(root, {
    frame(dt, calm) {
      let moving = false;
      if (running) {
        target = Math.min(cfg.span, target + rate * dt);
        tau = 0.05;
        if (target >= cfg.span) running = false;
        moving = true;
      }
      if (pressT > 0) {
        pressT = Math.max(0, pressT - dt);
        moving = true;
      }
      moving = settle(press, pressT > 0 ? 1 : 0, dt, 0.035, calm) || moving;
      moving = settle(v, target, dt, tau, calm) || moving;
      moving = settle(glow, v.x >= cfg.limit ? 1 : 0, dt, 0.09, calm) || moving;
      paint();
      return moving;
    },
    tour(t) {
      running = false;
      const next = tourAt(t);
      // The reset is a fly-back, faster than the sweep; each run starts with
      // a press of the button, as a crew would start it.
      if (lastTourV === 0 && next > 0) pushButton();
      lastTourV = next;
      tau = next < target - 1 ? 0.22 : 0.06;
      target = next;
    },
  });

  const toggleRun = () => {
    pushButton();
    if (running) running = false;
    else {
      if (target >= cfg.span - 0.5) {
        target = 0;
        v.x = Math.min(v.x, cfg.span);
      }
      running = true;
    }
    runner.interact();
    say(running ? 'Clock running' : describe(Math.floor(target)));
  };

  const valueAt = (e: PointerEvent) => {
    const [x, y] = svgPoint(svg, e);
    let a = Math.atan2(x - cfg.hub[0], -(y - cfg.hub[1]));
    if (a < 0) a += Math.PI * 2;
    const raw = (a / (Math.PI * 2)) * cfg.span;
    // Choose the reading nearest the current one, so a drag across zero does
    // not throw the hand round the dial.
    const options = [raw - cfg.span, raw, raw + cfg.span];
    const best = options.reduce((p, q) => (Math.abs(q - target) < Math.abs(p - target) ? q : p));
    return Math.max(0, Math.min(cfg.span, best));
  };

  let dragging = false;
  // The button's touch target is at least 44 css px across, however small
  // the drawing is on screen.
  const onButton = (e: PointerEvent) => {
    if ((e.target as Element).closest('[data-btn]')) return true;
    const [x, y] = svgPoint(svg, e);
    const r = svg.getBoundingClientRect();
    const k = r.width / svg.viewBox.baseVal.width;
    return Math.hypot(x - cfg.btn[0], y - cfg.btn[1]) * k < 26;
  };
  stage.addEventListener('pointerdown', (e) => {
    if (onButton(e)) {
      toggleRun();
      return;
    }
    running = false;
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    tau = 0.12;
    target = valueAt(e);
    runner.interact();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    target = valueAt(e);
    runner.interact();
  });
  const end = (e: PointerEvent) => {
    dragging = false;
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    say(describe(Math.floor(target)));
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  stage.addEventListener('keydown', (e) => {
    const from = runner.touring() ? v.x : target;
    let next: number | null = null;
    const step = e.shiftKey ? cfg.big : cfg.step;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.floor(from + 1e-6) + step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.ceil(from - 1e-6) - step;
    else if (e.key === 'PageUp') next = from + cfg.big;
    else if (e.key === 'PageDown') next = from - cfg.big;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = cfg.limit;
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggleRun();
      return;
    }
    if (next === null) return;
    running = false;
    e.preventDefault();
    tau = 0.12;
    target = Math.max(0, Math.min(cfg.span, next));
    v.v = 0;
    runner.interact();
    say(describe(Math.floor(target)));
  });
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="timer"]').forEach(mountTimer);
}
