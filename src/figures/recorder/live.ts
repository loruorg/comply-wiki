import { announcer, ease, run, settle, spring, svgPoint } from '../kit/live';
import { bandPath, camera, MM_PER_MONTH, PEN_X, rollerKnurl, tracePath, WINDOWS } from './build';
import { pathOf } from '../kit/geo';

interface Cfg {
  perMonth: [number, number];
  knob: [number, number];
  toggle: [number, number];
  w: number;
  t: number;
  gap: number;
}

export function mountRecorder(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as Cfg;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const paper = root.querySelector<SVGGElement>('[data-paper]');
  if (!stage || !svg || !paper) return;
  const band = root.querySelector<SVGPathElement>('[data-band]');
  const edges = root.querySelector<SVGPathElement>('[data-edges]');
  const report = root.querySelector<SVGGElement>('[data-report]');
  const trace = root.querySelector<SVGPathElement>('[data-trace]');
  const lamp = root.querySelector<SVGCircleElement>('[data-lamp]');
  const knob = root.querySelector<SVGGElement>('[data-knob]');
  const up = root.querySelector<SVGGElement>('[data-toggle="up"]');
  const down = root.querySelector<SVGGElement>('[data-toggle="down"]');
  const rolls = [root.querySelector<SVGGElement>('[data-roll="-1"]'), root.querySelector<SVGGElement>('[data-roll="1"]')];
  const digits = [0, 1, 2].map((k) => root.querySelector<SVGTextElement>(`[data-digit="${k}"] text`));
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  const say = announcer(root);

  const c = camera();
  const sec = lamp?.getAttribute('fill') ?? '#234993';
  const W0 = cfg.w;
  const t = spring(cfg.t);
  let target = cfg.t;
  let w = cfg.w;
  const bw = spring(cfg.w);
  const ka = spring(WINDOWS.indexOf(cfg.w as 3 | 6 | 12));
  let running = false;
  let tau = 0.12;
  let lastText = '';
  let lastTrace = -1;
  let lastBand = -1;
  let lastRoll = NaN;

  const end = () => w + cfg.gap;
  const weeksLeft = (x: number) => {
    const n = Math.max(1, Math.round((end() - x) * 4.345));
    return `${n} ${n === 1 ? 'week' : 'weeks'}`;
  };
  const text = () => {
    const x = t.x;
    if (x < w) return `Month ${Math.max(0, x).toFixed(1)} of ${w} · window open, pen down`;
    if (x < end()) return `Window closed · report in about ${weeksLeft(x)}`;
    return `Report issued · month ${end().toFixed(1)}`;
  };
  const spoken = () => {
    const x = t.x;
    if (x < w) return `${w}-month window, month ${Math.max(0, x).toFixed(1)}. Window open.`;
    if (x < end()) return `${w}-month window closed. Report due in about ${weeksLeft(x)}.`;
    return `Report issued, ${end().toFixed(1)} months after the window opened.`;
  };

  function paint() {
    const x = t.x;
    paper!.setAttribute('transform', `translate(${(cfg.perMonth[0] * x).toFixed(2)} ${(cfg.perMonth[1] * x).toFixed(2)})`);
    const drawn = Math.round(Math.max(0, Math.min(x, bw.x)) * 200) / 200;
    if (drawn !== lastTrace && trace) {
      lastTrace = drawn;
      trace.setAttribute('d', tracePath(c, drawn));
    }
    if (Math.abs(bw.x - lastBand) > 1e-3) {
      lastBand = bw.x;
      band?.setAttribute('d', bandPath(c, bw.x));
      const xe = PEN_X + bw.x * MM_PER_MONTH;
      edges?.setAttribute('d', pathOf(c, [[PEN_X, 7.94, 81], [PEN_X, 7.94, 127]], false) + pathOf(c, [[xe, 7.94, 81], [xe, 7.94, 127]], false));
      report?.setAttribute('transform', `translate(${(-cfg.perMonth[0] * (bw.x - W0)).toFixed(2)} ${(-cfg.perMonth[1] * (bw.x - W0)).toFixed(2)})`);
    }
    lamp?.setAttribute('fill', x >= 0 && x < bw.x ? sec : '#d9dde2');
    knob?.setAttribute('transform', `rotate(${(-50 + ka.x * 50).toFixed(2)} ${cfg.knob[0]} ${cfg.knob[1]})`);
    up?.setAttribute('opacity', running ? '1' : '0');
    down?.setAttribute('opacity', running ? '0' : '1');
    const phase = (x * MM_PER_MONTH) / 7;
    if (Math.abs(phase - lastRoll) > 0.01) {
      lastRoll = phase;
      if (rolls[0]) rolls[0].innerHTML = rollerKnurl(c, -1, phase);
      if (rolls[1]) rolls[1].innerHTML = rollerKnurl(c, 1, phase);
    }
    const m = Math.max(0, x);
    const d = [Math.floor(m / 10) % 10, Math.floor(m) % 10, Math.floor(m * 10) % 10];
    digits.forEach((el, k) => {
      if (el && el.textContent !== String(d[k])) el.textContent = String(d[k]);
    });
    const s = text();
    if (s !== lastText) {
      lastText = s;
      if (readout) readout.textContent = s;
    }
  }

  // Tour: run each window length in turn from the day it opens to the report.
  const order = [3, 6, 12];
  const segment = (_len: number) => 1.2 + 7.5 + 1.8;
  const cycle = order.reduce((n, l) => n + segment(l), 0);
  let tourW = -1;
  function tour(clock: number) {
    let k = clock % cycle;
    for (const len of order) {
      const s = segment(len);
      if (k < s) {
        if (tourW !== len) {
          tourW = len;
          w = len;
          target = 0;
          tau = 0.25;
        }
        const total = len + cfg.gap + 0.4;
        if (k < 1.2) target = 0;
        else if (k < 8.7) {
          target = total * ease((k - 1.2) / 7.5);
          tau = 0.05;
        } else target = total;
        running = k >= 1.2 && k < 8.7;
        return;
      }
      k -= s;
    }
  }

  let touringNow = () => false;
  const runner = run(root, {
    frame(dt, calm) {
      let moving = false;
      if (running && !touringNow()) {
        target = Math.min(end() + 0.4, target + dt * Math.max(0.6, w / 6));
        tau = 0.05;
        if (target >= end() + 0.4) running = false;
        moving = true;
      }
      moving = settle(t, target, dt, tau, calm) || moving;
      moving = settle(bw, w, dt, 0.18, calm) || moving;
      moving = settle(ka, WINDOWS.indexOf(w as 3 | 6 | 12), dt, 0.12, calm) || moving;
      paint();
      return moving;
    },
    tour,
  });

  touringNow = () => runner.touring();

  const setWindow = (next: number) => {
    w = next;
    runner.interact();
    say(spoken());
  };
  const toggleRun = () => {
    if (!running && t.x >= end()) {
      target = 0;
      t.x = 0;
    }
    running = !running;
    runner.interact();
    say(running ? `Chart running, ${w}-month window` : spoken());
  };

  const near = (e: PointerEvent, p: [number, number]) => {
    const [x, y] = svgPoint(svg, e);
    const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    return Math.hypot(x - p[0], y - p[1]) * k < 26;
  };

  let dragX: number | null = null;
  let dragT = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (near(e, cfg.knob)) {
      setWindow(WINDOWS[(WINDOWS.indexOf(w as 3 | 6 | 12) + 1) % WINDOWS.length]!);
      return;
    }
    if (near(e, cfg.toggle)) {
      toggleRun();
      return;
    }
    running = false;
    dragX = svgPoint(svg, e)[0];
    dragT = target;
    stage.setPointerCapture(e.pointerId);
    runner.interact();
  });
  stage.addEventListener('pointermove', (e) => {
    if (dragX === null) return;
    const dx = svgPoint(svg, e)[0] - dragX;
    // Dragging the paper left moves time forward, as it would under the pen.
    target = Math.max(0, Math.min(end() + 0.4, dragT + dx / cfg.perMonth[0]));
    tau = 0.08;
    runner.interact();
  });
  const release = (e: PointerEvent) => {
    if (dragX === null) return;
    dragX = null;
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    say(spoken());
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  stage.addEventListener('keydown', (e) => {
    const i = WINDOWS.indexOf(w as 3 | 6 | 12);
    const step = e.shiftKey ? 2 : 0.5;
    if (e.key === 'ArrowUp') setWindow(WINDOWS[Math.min(WINDOWS.length - 1, i + 1)]!);
    else if (e.key === 'ArrowDown') setWindow(WINDOWS[Math.max(0, i - 1)]!);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      running = false;
      const from = runner.touring() ? t.x : target;
      target = Math.max(0, Math.min(end() + 0.4, from + (e.key === 'ArrowRight' ? step : -step)));
      tau = 0.1;
      runner.interact();
      say(spoken());
    } else if (e.key === 'Home') {
      running = false;
      target = 0;
      runner.interact();
    } else if (e.key === 'End') {
      running = false;
      target = end();
      runner.interact();
    } else if (e.key === ' ' || e.key === 'Enter') toggleRun();
    else return;
    e.preventDefault();
  });
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="recorder"]').forEach(mountRecorder);
}
