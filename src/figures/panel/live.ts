import { announcer, bounce, run, settle, spring, svgPoint, type Spring } from '../kit/live';
import { setDetail } from '../kit/geo';
import { camera, castSvg, guardSvg, leverSvg, type PanelLive } from './build';

interface Cfg extends PanelLive {
  names: string[];
  rest: boolean[];
}

/** A part that hits a hard stop bounces back off it instead of passing through. */
const stop = (x: number) => (x > 1 ? 2 - x : x < 0 ? -x : x);

export function mountPanel(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as Cfg;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  if (!stage || !svg) return;
  const n = cfg.names.length;
  const q = <T extends Element>(sel: string) => svg.querySelector<T>(sel);
  const guards = Array.from({ length: n }, (_, i) => q<SVGGElement>(`[data-guard="${i}"]`));
  const levers = Array.from({ length: n }, (_, i) => q<SVGGElement>(`[data-lever="${i}"]`));
  const casts = Array.from({ length: n }, (_, i) => q<SVGGElement>(`[data-cast="${i}"]`));
  const lamps = Array.from({ length: n }, (_, i) => q<SVGGElement>(`[data-lit="${i}"]`));
  const mLamp = q<SVGGElement>('[data-lit="m"]');
  const mCap = q<SVGGElement>('[data-press]');
  const marker = q<SVGGElement>('[data-focus]');

  const c = camera();
  setDetail(c.s);
  const say = announcer(root);

  const on = cfg.rest.slice();
  const guard: Spring[] = on.map((b) => spring(b ? 1 : 0));
  const lever: Spring[] = on.map((b) => spring(b ? 1 : 0));
  const glow: Spring[] = on.map((b) => spring(b ? 1 : 0));
  const lit = on.slice();
  const drawnG = guard.map((s) => s.x);
  const drawnL = lever.map((s) => s.x);
  let acked = false;
  const mGlow = spring(lit.some(Boolean) ? 1 : 0);
  const press = spring(0);
  let pressT = 0;
  let focus = 0;
  const focusX = spring(0);
  let shownText = '';

  const litNames = () => cfg.names.filter((_, i) => lit[i]);
  const text = () => {
    const l = litNames();
    return l.length ? `${l.length} lit · ${l.join(', ')}` : 'No regime lit';
  };
  const spoken = () => {
    const l = cfg.names.filter((_, i) => on[i]);
    return l.length ? `${l.length} lit: ${l.join(', ')}.` : 'No regime lit.';
  };

  function paint() {
    for (let i = 0; i < n; i++) {
      const g = stop(guard[i]!.x);
      const t = stop(lever[i]!.x);
      const gMoved = Math.abs(g - drawnG[i]!) > 5e-4;
      const tMoved = Math.abs(t - drawnL[i]!) > 5e-4;
      if (gMoved) {
        drawnG[i] = g;
        if (guards[i]) guards[i]!.innerHTML = guardSvg(c, i, g);
      }
      if (tMoved) {
        drawnL[i] = t;
        if (levers[i]) levers[i]!.innerHTML = leverSvg(c, i, t);
      }
      if ((gMoved || tMoved) && casts[i]) casts[i]!.innerHTML = castSvg(c, cfg.id, i, g, t);
      lamps[i]?.setAttribute('opacity', glow[i]!.x.toFixed(3));
    }
    mLamp?.setAttribute('opacity', mGlow.x.toFixed(3));
    mCap?.setAttribute('transform', press.x > 0.001 ? `translate(${(cfg.press[0] * press.x).toFixed(2)} ${(cfg.press[1] * press.x).toFixed(2)})` : '');
    const fx = cfg.focus[0]! + (cfg.focus[n - 1]! - cfg.focus[0]!) * (focusX.x / Math.max(1, n - 1));
    marker?.setAttribute('transform', `translate(${fx.toFixed(2)} 0)`);
    const t = text();
    if (t !== shownText) {
      shownText = t;
      if (readout) readout.textContent = t;
    }
  }

  function frame(dt: number, calm: boolean): boolean {
    let moving = false;
    let newLight = false;
    for (let i = 0; i < n; i++) {
      // The guard leads on the way up; on the way down the lever goes first
      // and the guard follows it shut.
      const gWant = on[i] || stop(lever[i]!.x) > 0.3 ? 1 : 0;
      moving = bounce(guard[i]!, gWant, dt, 320, 25, calm) || moving;
      const lWant = on[i] && stop(guard[i]!.x) > 0.75 ? 1 : 0;
      moving = bounce(lever[i]!, lWant, dt, 1300, 40, calm) || moving;
      // The capsule lights as the lever passes centre, and goes out the
      // moment the switch is thrown back.
      const l = !!on[i] && lever[i]!.x > 0.5;
      if (l && !lit[i]) newLight = true;
      lit[i] = l;
      moving = settle(glow[i]!, lit[i] ? 1 : 0, dt, 0.085, calm) || moving;
    }
    if (newLight) acked = false;
    if (pressT > 0) {
      pressT = Math.max(0, pressT - dt);
      moving = true;
    }
    moving = settle(press, pressT > 0 ? 1 : 0, dt, 0.035, calm) || moving;
    moving = settle(mGlow, lit.some(Boolean) && !acked ? 1 : 0, dt, 0.085, calm) || moving;
    moving = settle(focusX, focus, dt, 0.09, calm) || moving;
    paint();
    return moving;
  }

  const pressMaster = () => {
    pressT = 0.16;
    if (on.some(Boolean)) acked = true;
  };

  // Tour: the switches go on one at a time, the master caution is pressed
  // out, then everything is cleared and it starts again.
  const T0 = 0.9;
  const STEP = 1.5;
  const ACK = T0 + (n - 1) * STEP + 1.9;
  const CLEAR = ACK + 1.5;
  const CYCLE = CLEAR + 1.7;
  let lastK = -1;
  function tour(t: number) {
    const k = t % CYCLE;
    for (let i = 0; i < n; i++) on[i] = k >= T0 + i * STEP && k < CLEAR;
    if (lastK >= 0 && lastK < ACK && k >= ACK) pressMaster();
    lastK = k;
  }

  const runner = run(root, { frame, tour });

  function flip(i: number) {
    on[i] = !on[i];
    runner.interact();
    say(`${cfg.names[i]} ${on[i] ? 'lit' : 'off'}. ${spoken()}`);
  }

  function clearAll() {
    on.fill(false);
    runner.interact();
    say(spoken());
  }

  /** Column under a point, with every target at least 44 css px wide. */
  function hit(e: MouseEvent): number | 'm' | null {
    const [x, y] = svgPoint(svg!, e as PointerEvent);
    const r = svg!.getBoundingClientRect();
    const k = r.width / svg!.viewBox.baseVal.width;
    const grow = (a: number, b: number) => Math.max(0, (44 / k - (b - a)) / 2);
    for (let i = 0; i < n; i++) {
      const [x0, y0, x1, y1] = cfg.cols[i]!;
      const gx = grow(x0, x1);
      if (x >= x0 - gx && x <= x1 + gx && y >= y0 && y <= y1) return i;
    }
    const [mx0, my0, mx1, my1] = cfg.master;
    const gx = grow(mx0, mx1);
    const gy = grow(my0, my1);
    if (x >= mx0 - gx && x <= mx1 + gx && y >= my0 - gy && y <= my1 + gy) return 'm';
    return null;
  }

  stage.addEventListener('click', (e) => {
    const h = hit(e);
    if (h === null) return;
    if (h === 'm') {
      pressMaster();
      runner.interact();
      say(acked ? 'Master caution reset. The regime lights stay on.' : spoken());
      return;
    }
    focus = h;
    flip(h);
  });

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    stage.style.cursor = hit(e) === null ? '' : 'pointer';
  });

  stage.addEventListener('keydown', (e) => {
    const d = Number(e.key);
    if (Number.isInteger(d) && d >= 1 && d <= n) {
      focus = d - 1;
      flip(d - 1);
    } else if (e.key === 'ArrowRight') {
      focus = Math.min(n - 1, focus + 1);
      runner.interact();
      say(`Switch ${focus + 1}, ${cfg.names[focus]}, ${on[focus] ? 'on' : 'off'}`);
    } else if (e.key === 'ArrowLeft') {
      focus = Math.max(0, focus - 1);
      runner.interact();
      say(`Switch ${focus + 1}, ${cfg.names[focus]}, ${on[focus] ? 'on' : 'off'}`);
    } else if (e.key === ' ' || e.key === 'Enter') flip(focus);
    else if (e.key === 'Escape') clearAll();
    else return;
    e.preventDefault();
  });

  stage.addEventListener('focus', () => say(`Switch ${focus + 1}, ${cfg.names[focus]}. ${spoken()}`));
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="panel"]').forEach(mountPanel);
}
