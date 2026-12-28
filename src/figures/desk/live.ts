import { announcer, ease, run, settle, spring, svgPoint } from '../kit/live';
import { SEGMENT_FILL, segmentState, type Channel, type DeskGeo, type SegmentState } from './build';
import { gapOf, summary } from './profile';

export interface DeskLive {
  channels: Channel[];
  geo: DeskGeo;
}

export function mountDesk(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as DeskLive;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  const marker = root.querySelector<SVGGElement>('[data-focus]');
  if (!stage || !svg) return;

  const { geo } = cfg;
  const say = announcer(root);
  const start = cfg.channels.map((c) => ({ ...c }));
  const now = cfg.channels.map((c) => ({ ...c }));
  const n = now.length;
  const caps = now.map((_, i) => root.querySelector<SVGGElement>(`[data-cap="${i}"]`));
  const ladders = now.map((_, i) => Array.from(root.querySelectorAll<SVGElement>(`[data-ladder="${i}"] [data-seg]`)));
  const target = now.map((c) => spring(c.target / c.of));
  const met = now.map((c) => spring(c.met / c.of));
  const states: SegmentState[][] = ladders.map((l) => l.map(() => 'off'));
  const travel = geo.y[0] - geo.y[1];
  const focusX = spring(0);
  let focus = 0;
  let shown = '';
  let first = true;
  /** Functions still to close, widest gap first, while the desk works the list. */
  let queue: number[] = [];
  let wait = 0;

  function paint() {
    now.forEach((_, i) => {
      caps[i]?.setAttribute('transform', `translate(0 ${(-travel * target[i]!.x).toFixed(2)})`);
      ladders[i]!.forEach((el, k) => {
        const s = segmentState(k, met[i]!.x + 1e-3, target[i]!.x + 1e-3);
        if (s === states[i]![k] && !first) return;
        states[i]![k] = s;
        el.setAttribute('fill', SEGMENT_FILL[s]);
      });
    });
    first = false;
    marker?.setAttribute('transform', `translate(${(focusX.x * (geo.x[1]! - geo.x[0]!)).toFixed(2)} 0)`);
    const t = summary(now).text;
    if (t !== shown) {
      shown = t;
      if (readout) readout.textContent = t;
    }
  }

  function reset() {
    queue = [];
    start.forEach((c, i) => Object.assign(now[i]!, c));
  }

  /** Works the gap list: one function at a time, widest gap first. */
  function close() {
    queue = now
      .map((c, i) => ({ i, gap: gapOf(c) }))
      .filter((g) => g.gap > 0)
      .sort((a, b) => b.gap - a.gap)
      .map((g) => g.i);
    wait = 0;
  }

  // Tour: the targets are set across the desk, the gaps show, then the list
  // is worked from the widest gap to the narrowest.
  const SET = 2.6;
  const LOOK = 1.7;
  const WORK = SET + LOOK;
  const CYCLE = WORK + n * 0.75 + 3.4;
  let last = -1;
  function tour(t: number) {
    const k = t % CYCLE;
    if (k < last || last < 0) reset();
    if (k < SET) {
      now.forEach((c, i) => {
        const p = ease((k / SET) * (n + 2) * 0.42 - i * 0.36);
        c.target = Math.round(c.met + (start[i]!.target - c.met) * p);
      });
    } else if (last < WORK && k >= WORK) close();
    last = k;
  }

  const runner = run(root, {
    frame(dt, calm) {
      let moving = false;
      if (queue.length) {
        wait -= dt;
        moving = true;
        if (wait <= 0 || calm) {
          const i = queue.shift()!;
          now[i]!.met = now[i]!.target;
          wait = 0.75;
        }
      }
      now.forEach((c, i) => {
        moving = settle(target[i]!, c.target / c.of, dt, 0.06, calm) || moving;
        moving = settle(met[i]!, c.met / c.of, dt, 0.13, calm) || moving;
      });
      moving = settle(focusX, focus, dt, 0.07, calm) || moving;
      paint();
      return moving || queue.length > 0;
    },
    tour,
  });

  function setTarget(i: number, value: number) {
    const c = now[i]!;
    queue = [];
    c.target = Math.max(0, Math.min(c.of, value));
    // A target below today's level leaves no gap; it does not undo the work.
    c.met = start[i]!.met;
    runner.interact();
  }
  const spokenChannel = (i: number) => `${now[i]!.name}, target ${now[i]!.target} of ${now[i]!.of} outcomes, ${gapOf(now[i]!)} to close.`;
  function toggle() {
    if (now.some((c) => gapOf(c) > 0) && !queue.length) {
      close();
      say('Closing the gaps, widest first.');
    } else {
      reset();
      say(summary(now).spoken);
    }
    runner.interact();
  }

  const channelAt = (x: number) => {
    const i = Math.round((x - geo.x[0]!) / (geo.half * 2));
    return i >= 0 && i < n ? i : null;
  };
  const valueAt = (i: number, y: number) => Math.round(((geo.y[0] - y) / travel) * now[i]!.of);
  let drag: { id: number; i: number } | null = null;
  /** The pointer that went down on the function codes. A scroll cancels it. */
  let pressed: number | null = null;

  // A touch that starts on a cap moves the fader; anywhere else it scrolls the page.
  for (const cap of caps) if (cap) cap.style.touchAction = 'none';
  stage.addEventListener('pointerdown', (e) => {
    const [x, y] = svgPoint(svg, e);
    const i = channelAt(x);
    if (i === null || y < geo.y[1] - 24) return;
    // Below the faders are the function codes: pressing them works the gap list.
    if (y > geo.y[0] + 24) {
      pressed = e.pointerId;
      return;
    }
    focus = i;
    drag = { id: e.pointerId, i };
    stage.setPointerCapture(e.pointerId);
    if (e.pointerType === 'mouse') setTarget(i, valueAt(i, y));
    else runner.interact();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) {
      if (e.pointerType === 'mouse') {
        const [x, y] = svgPoint(svg, e);
        stage.style.cursor = channelAt(x) === null ? '' : y > geo.y[0] + 24 ? 'pointer' : 'ns-resize';
      }
      return;
    }
    setTarget(drag.i, valueAt(drag.i, svgPoint(svg, e)[1]));
  });
  stage.addEventListener('pointerup', (e) => {
    if (pressed === e.pointerId) {
      pressed = null;
      toggle();
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    setTarget(drag.i, valueAt(drag.i, svgPoint(svg, e)[1]));
    say(spokenChannel(drag.i));
    drag = null;
  });
  stage.addEventListener('pointercancel', () => {
    drag = null;
    pressed = null;
  });

  stage.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 5 : 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      focus = Math.max(0, Math.min(n - 1, focus + (e.key === 'ArrowRight' ? 1 : -1)));
      runner.interact();
      say(spokenChannel(focus));
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      setTarget(focus, now[focus]!.target + (e.key === 'ArrowUp' ? step : -step));
      say(spokenChannel(focus));
    } else if (e.key === ' ' || e.key === 'Enter') toggle();
    else return;
    e.preventDefault();
  });
  stage.addEventListener('focus', () => say(spokenChannel(focus)));
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="desk"]').forEach(mountDesk);
}
