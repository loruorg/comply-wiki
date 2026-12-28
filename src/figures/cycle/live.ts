import { announcer, bounce, ease, run, settle, spring, svgPoint } from '../kit/live';
import { setDetail } from '../kit/geo';
import { camera, pawlAt, pawlSvg, rimKnurl } from './build';
import { phase, type CycleLive } from './phase';

export function mountCycle(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as CycleLive;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  const pawl = root.querySelector<SVGGElement>('[data-pawl]');
  const knurlG = root.querySelector<SVGGElement>('[data-knurl]');
  const wheels = Array.from(root.querySelectorAll<SVGGElement>('[data-wheel]'));
  const cards = Array.from(root.querySelectorAll<SVGGElement>('[data-card]'));
  if (!stage || !svg || !pawl || !knurlG) return;

  const c = camera();
  setDetail(c.s);
  const say = announcer(root);
  const deg = 360 / cfg.span;
  const pins = cfg.events.map((e) => e.at);
  const v = spring(cfg.rest);
  let target = cfg.rest;
  let tau = 0.12;
  const drops = pins.map((at) => spring(cfg.rest >= at ? 1 : 0));
  let drawnDeg = NaN;
  let drawnPawl = NaN;
  let shown = -1;

  function paint() {
    const x = Math.max(0, Math.min(cfg.span, v.x));
    const d = x * deg;
    if (Math.abs(d - drawnDeg) > 0.01 || Number.isNaN(drawnDeg)) {
      drawnDeg = d;
      const t = `rotate(${d.toFixed(2)} ${cfg.hub[0]} ${cfg.hub[1]})`;
      for (const w of wheels) w.setAttribute('transform', t);
      knurlG!.innerHTML = rimKnurl(c, d);
    }
    const a = pawlAt(pins, cfg.span, x);
    if (Math.abs(a - drawnPawl) > 1e-3 || Number.isNaN(drawnPawl)) {
      drawnPawl = a;
      pawl!.innerHTML = pawlSvg(c, a);
    }
    drops.forEach((s, i) => {
      // The card lands on a stop: overshoot folds back instead of passing it.
      const k = s.x > 1 ? 2 - s.x : Math.max(0, s.x);
      cards[i]?.setAttribute('transform', `translate(0 ${(cfg.drop * k).toFixed(2)})`);
    });
    const n = Math.round(x);
    if (n !== shown) {
      shown = n;
      const p = phase(cfg, n);
      if (readout) readout.textContent = p.text;
      stage!.setAttribute('aria-valuenow', String(n));
      stage!.setAttribute('aria-valuetext', p.spoken);
    }
  }

  // Tour: run to each pin in turn, wait there while its card drops, and go on.
  // The last pin stands where the first month does, so the wheel never has to
  // fly back: the cards lift and the next certificate begins.
  const START = 0.9;
  const LEG = 2.6;
  const HOLD = 1.5;
  const stops = [0, ...pins];
  const CYCLE = START + pins.length * (LEG + HOLD);
  function tourAt(t: number): number {
    const k = (t % CYCLE) - START;
    if (k <= 0) return 0;
    const i = Math.min(pins.length - 1, Math.floor(k / (LEG + HOLD)));
    const from = stops[i]!;
    return from + (stops[i + 1]! - from) * ease((k - i * (LEG + HOLD)) / LEG);
  }

  const runner = run(root, {
    frame(dt, calm) {
      let moving = settle(v, target, dt, tau, calm);
      drops.forEach((s, i) => {
        moving = bounce(s, v.x >= pins[i]! - 0.05 ? 1 : 0, dt, 420, 24, calm) || moving;
      });
      paint();
      return moving;
    },
    tour(t) {
      const next = tourAt(t);
      if (next < target - cfg.span / 2) v.x = 0;
      tau = 0.05;
      target = next;
    },
  });

  function go(next: number) {
    tau = 0.14;
    target = Math.max(0, Math.min(cfg.span, next));
    runner.interact();
    say(phase(cfg, Math.round(target)).spoken);
  }
  /** On to the next pin, and from the last one to a new certificate. */
  function advance() {
    const from = Math.round(target);
    if (from >= cfg.span) {
      v.x = 0;
      v.v = 0;
      target = 0;
    }
    go(pins.find((at) => at > (from >= cfg.span ? 0 : from)) ?? cfg.span);
    tau = 0.3;
  }

  const angle = (e: PointerEvent) => {
    const [x, y] = svgPoint(svg, e);
    return (Math.atan2(y - cfg.hub[1], x - cfg.hub[0]) * 180) / Math.PI;
  };
  let drag: { id: number; a: number; moved: number } | null = null;
  stage.addEventListener('pointerdown', (e) => {
    drag = { id: e.pointerId, a: angle(e), moved: 0 };
    if (runner.touring()) target = v.x;
    stage.setPointerCapture(e.pointerId);
    runner.interact();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const a = angle(e);
    let d = a - drag.a;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    drag.a = a;
    drag.moved += Math.abs(d);
    tau = 0.06;
    target = Math.max(0, Math.min(cfg.span, target + d / deg));
    runner.interact();
  });
  stage.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const tapped = drag.moved < 3;
    drag = null;
    if (tapped) advance();
    else go(Math.round(target));
  });
  stage.addEventListener('pointercancel', () => {
    drag = null;
  });

  stage.addEventListener('keydown', (e) => {
    const from = Math.round(runner.touring() ? v.x : target);
    const step = e.shiftKey ? 3 : 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') go(from + step);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') go(from - step);
    else if (e.key === 'PageUp') go(from + 6);
    else if (e.key === 'PageDown') go(from - 6);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(cfg.span);
    else if (e.key === ' ' || e.key === 'Enter') advance();
    else return;
    e.preventDefault();
  });
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="cycle"]').forEach(mountCycle);
}
