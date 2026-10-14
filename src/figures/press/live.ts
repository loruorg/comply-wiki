import { type Runner, announcer, bounce, ease, run, settle, spring, svgPoint } from '../kit/live';
import { project, shift } from '../kit/geo';
import { GAP0, KNOB_R_MM, PHI0, SHEET_OUT, camera, gapAt, knobCentre, leverSvg, pivotScreen, shadowPerMm, springD } from './build';

export interface PressText {
  /** Readouts. {n} is replaced by whole millimetres. */
  up: string;
  pressing: string;
  releasing: string;
  closed: string;
  empty: string;
  sealed: string;
  feed: string;
  /** Spoken on phase changes only. */
  sayPressing: string;
  sayClosed: string;
  sayEmpty: string;
  saySealed: string;
  sayFeed: string;
  sayUp: string;
}

type Mode = 'in' | 'out' | 'feed';

/** Lever travel at which the dies are taken to be closed on the sheet. */
const CLOSED = 0.985;
/** Lever travel per second under a held key or a one-press cycle. */
const RATE = 2.2;
const FADE = 0.22;
const HOLD_OUT = 2.2;

export function mountPress(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as PressText;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const leverG = root.querySelector<SVGGElement>('[data-lever]');
  const knobG = root.querySelector<SVGGElement>('[data-knob]');
  const rams = Array.from(root.querySelectorAll<SVGGElement>('[data-ram]'));
  const sheets = Array.from(root.querySelectorAll<SVGGElement>('[data-sheet]'));
  const seal = root.querySelector<SVGGElement>('[data-seal]');
  const springBack = Array.from(root.querySelectorAll<SVGPathElement>('[data-spring="back"] path'));
  const springFront = Array.from(root.querySelectorAll<SVGPathElement>('[data-spring="front"] path'));
  const dshadow = root.querySelector<SVGGElement>('[data-dshadow]');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  if (!stage || !svg || !leverG || !knobG) return;

  const c = camera();
  const say = announcer(root);
  const k0 = project(c, knobCentre(PHI0));
  const perGap = shift(c, [0, 0, 1]);
  const perX = shift(c, [1, 0, 0]);
  const perShadow = shadowPerMm(c);
  const pivot = pivotScreen(c);
  const knobTravel = project(c, knobCentre(0))[1] - k0[1];

  /* State, matching the server-rendered pose: lever up, a sealed report out of the throat. */
  const p = spring(0);
  let pT = 0;
  let releasing = false;
  const sx = spring(SHEET_OUT);
  const so = spring(1);
  let sxT = SHEET_OUT;
  let soT = 1;
  let sealed = true;
  let mode: Mode = 'out';
  /** The sheet moves on by itself once a press has been made or the tour runs. */
  let auto = false;
  let waitOut = 0;
  let outHold = 0;
  let feedT = 0;

  let drag: { id: number; y0: number; p0: number; t0: number; moved: boolean } | null = null;
  let hold = false;
  let holdT = 0;
  let cycle: { closedT: number } | null = null;
  let tourPress: number | null = null;
  let tourIdle = 0;
  let wasTouring = false;

  // Assigned once run() returns; run() draws the first frame before that.
  let runner: Runner | undefined;
  const touring = () => runner?.touring() ?? false;

  const home = () => mode === 'in' && Math.abs(sx.x) < 1 && so.x > 0.95;
  const lifted = () => p.x < 0.03 && pT === 0 && !hold && !cycle && !drag;

  function startFeed(calm: boolean) {
    if (mode !== 'out') return;
    if (calm) {
      sealed = false;
      mode = 'in';
      sxT = 0;
      soT = 1;
      return;
    }
    mode = 'feed';
    feedT = 0;
  }

  function release() {
    pT = 0;
    releasing = true;
    cycle = null;
    hold = false;
  }

  function stepSheet(dt: number, calm: boolean): boolean {
    let pending = false;
    if (mode === 'in') {
      sxT = 0;
      soT = 1;
      if (sealed && auto) {
        pending = true;
        if (lifted()) {
          waitOut += dt;
          if (waitOut > 0.5) {
            mode = 'out';
            outHold = 0;
            waitOut = 0;
          }
        } else waitOut = 0;
      }
    } else if (mode === 'out') {
      sxT = SHEET_OUT;
      soT = 1;
      if (auto) {
        pending = true;
        if (Math.abs(sx.x - SHEET_OUT) < 0.6 && lifted()) {
          outHold += dt;
          if (outHold > HOLD_OUT) startFeed(calm);
        }
      }
    } else {
      pending = true;
      feedT += dt;
      if (feedT < FADE) soT = 0;
      else {
        if (sealed && so.x < 0.02) sealed = false;
        if (!sealed) soT = 1;
        if (feedT > FADE * 2) sxT = 0;
      }
      if (feedT > FADE * 2 && Math.abs(sx.x) < 1) mode = 'in';
    }
    // The tour slides the sheet slowly; a reader's press feeds it briskly.
    let moving = settle(sx, sxT, dt, touring() ? 0.26 : 0.15, calm);
    moving = settle(so, soT, dt, 0.07, calm) || moving;
    return moving || pending;
  }

  let lastPhi = Infinity;
  let lastGap = Infinity;
  let lastSx = Infinity;
  let lastSo = Infinity;
  let lastText = '';
  let lastPhase = '';
  let sealShown = true;

  function phase(): { text: string; key: string; spoken: string } {
    const gap = gapAt(PHI0 * (1 - Math.min(1, p.x)));
    const mm = String(Math.max(1, Math.ceil(gap - 0.15)));
    if (p.x >= CLOSED) return home() ? { text: cfg.closed, key: 'closed', spoken: cfg.sayClosed } : { text: cfg.empty, key: 'empty', spoken: cfg.sayEmpty };
    if (p.x > 0.03 && !releasing) return { text: cfg.pressing.replace('{n}', mm), key: 'pressing', spoken: cfg.sayPressing };
    if (sealed && mode !== 'feed') return { text: cfg.sealed, key: 'sealed', spoken: cfg.saySealed };
    if (mode === 'feed' || (mode === 'in' && Math.abs(sx.x) > 0.5)) return { text: cfg.feed, key: 'feed', spoken: cfg.sayFeed };
    if (p.x > 0.03) return { text: cfg.releasing.replace('{n}', mm), key: 'releasing', spoken: '' };
    return { text: cfg.up, key: 'up', spoken: cfg.sayUp };
  }

  function paint() {
    const travel = Math.max(0, Math.min(1, p.x));
    const phi = PHI0 * (1 - travel);
    if (Math.abs(phi - lastPhi) > 0.0003) {
      lastPhi = phi;
      leverG!.innerHTML = leverSvg(c, phi);
      const k = project(c, knobCentre(phi));
      knobG!.setAttribute('transform', `translate(${(k[0] - k0[0]).toFixed(2)} ${(k[1] - k0[1]).toFixed(2)})`);
    }
    const gap = gapAt(phi);
    if (Math.abs(gap - lastGap) > 0.004) {
      lastGap = gap;
      const t = `translate(${(perGap[0] * gap).toFixed(2)} ${(perGap[1] * gap).toFixed(2)})`;
      for (const r of rams) r.setAttribute('transform', t);
      const [b, f] = springD(c, gap);
      for (const el of springBack) el.setAttribute('d', b);
      for (const el of springFront) el.setAttribute('d', f);
      if (dshadow) {
        dshadow.setAttribute('transform', `translate(${(perShadow[0] * gap).toFixed(2)} ${(perShadow[1] * gap).toFixed(2)})`);
        const near = 1 - gap / GAP0;
        dshadow.setAttribute('opacity', (0.05 + 0.3 * near * near).toFixed(3));
      }
    }
    if (Math.abs(sx.x - lastSx) > 0.01 || Math.abs(so.x - lastSo) > 0.004) {
      lastSx = sx.x;
      lastSo = so.x;
      const t = `translate(${(perX[0] * sx.x).toFixed(2)} ${(perX[1] * sx.x).toFixed(2)})`;
      for (const s of sheets) {
        s.setAttribute('transform', t);
        if (so.x > 0.999) s.removeAttribute('opacity');
        else s.setAttribute('opacity', so.x.toFixed(3));
      }
    }
    if (seal && sealShown !== sealed) {
      sealShown = sealed;
      seal.setAttribute('opacity', sealed ? '1' : '0');
    }
    const ph = phase();
    if (ph.text !== lastText) {
      lastText = ph.text;
      if (readout) readout.textContent = ph.text;
    }
    if (ph.key !== lastPhase) {
      lastPhase = ph.key;
      if (ph.spoken && !touring()) say(ph.spoken);
    }
  }

  function frame(dt: number, calm: boolean): boolean {
    let moving = false;
    if (wasTouring && !touring()) {
      wasTouring = false;
      if (tourPress !== null) {
        tourPress = null;
        if (!drag && !hold && !cycle) release();
      }
    }
    if (hold) {
      holdT += dt;
      pT = Math.min(1, pT + dt * RATE);
      moving = true;
    }
    if (cycle) {
      moving = true;
      if (cycle.closedT < 0) {
        pT = Math.min(1, pT + dt * RATE);
        if (p.x >= CLOSED) cycle.closedT = 0;
      } else {
        cycle.closedT += dt;
        if (cycle.closedT > 0.28) release();
      }
    }
    // The stop on the sheet guide: no full stroke until a sheet is home.
    const want = home() ? pT : Math.min(pT, 0.55);
    if (releasing && want === 0) {
      moving = bounce(p, 0, dt, 150, 7, calm) || moving;
      // The lever's tail meets the stop screw and rebounds a little.
      if (p.x < 0) {
        p.x = -p.x * 0.25;
        p.v = -p.v * 0.25;
        if (Math.abs(p.v) < 0.05) {
          p.x = 0;
          p.v = 0;
        }
      }
      if (p.x === 0 && p.v === 0) releasing = false;
    } else {
      moving = settle(p, want, dt, drag ? 0.05 : 0.07, calm) || moving;
    }
    if (p.x > 1) {
      p.x = 1;
      p.v = 0;
    }
    if (p.x >= CLOSED && home() && !sealed) {
      sealed = true;
      auto = true;
    }
    moving = stepSheet(dt, calm) || moving;
    paint();
    return moving;
  }

  // Tour: wait for a clean sheet, press slowly, hold, let go; the sheet then
  // slides out with its seal, and a clean one goes back in.
  function tour(_t: number, dt: number) {
    if (!wasTouring) {
      wasTouring = true;
      if (mode === 'out') outHold = Math.max(outHold, HOLD_OUT - 0.5);
    }
    auto = true;
    if (tourPress !== null) {
      tourPress += dt;
      const k = tourPress;
      if (k < 2.3) {
        pT = ease(k / 2.3);
        releasing = false;
      } else if (k < 3.2) pT = 1;
      else {
        tourPress = null;
        tourIdle = 0;
        release();
      }
    } else if (home() && !sealed && p.x < 0.02 && !releasing) {
      tourIdle += dt;
      if (tourIdle > 0.9) {
        tourPress = 0;
        tourIdle = 0;
      }
    } else tourIdle = 0;
  }

  const r = run(root, { frame, tour });
  runner = r;

  const takeOver = () => {
    tourPress = null;
    auto = true;
    r.interact();
  };

  function fullCycle() {
    takeOver();
    startFeed(r.calm());
    hold = false;
    releasing = false;
    cycle = { closedT: -1 };
  }

  /* ---- Pointer --------------------------------------------------------------- */
  const cssPerUnit = () => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;

  /** Near the lever or its knob, in CSS pixels: there a touch drag presses instead of scrolling. */
  function onLever(x: number, y: number): boolean {
    const k = cssPerUnit();
    const phi = PHI0 * (1 - Math.max(0, Math.min(1, p.x)));
    const kn = project(c, knobCentre(phi));
    if (Math.hypot(x - kn[0], y - kn[1]) * k < Math.max(30, KNOB_R_MM * c.s * k + 12)) return true;
    const dx = kn[0] - pivot[0];
    const dy = kn[1] - pivot[1];
    const t = Math.max(0, Math.min(1, ((x - pivot[0]) * dx + (y - pivot[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - (pivot[0] + dx * t), y - (pivot[1] + dy * t)) * k < 24;
  }

  stage.addEventListener(
    'touchstart',
    (e) => {
      const t = e.touches[0];
      if (!t || e.touches.length > 1) return;
      const r = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      const x = vb.x + ((t.clientX - r.left) * vb.width) / r.width;
      const y = vb.y + ((t.clientY - r.top) * vb.height) / r.height;
      if (onLever(x, y)) e.preventDefault();
    },
    { passive: false },
  );

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, y0: e.clientY, p0: Math.max(0, Math.min(1, p.x)), t0: performance.now(), moved: false };
    stage.setPointerCapture(e.pointerId);
    stage.style.cursor = 'grabbing';
    takeOver();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (e.pointerType === 'mouse') {
        const [x, y] = svgPoint(svg, e);
        stage.style.cursor = onLever(x, y) ? 'grab' : 'ns-resize';
      }
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y0;
    if (!drag.moved && Math.abs(dy) > 4) {
      drag.moved = true;
      startFeed(r.calm());
      cycle = null;
      hold = false;
    }
    if (drag.moved) {
      pT = Math.max(0, Math.min(1, drag.p0 + dy / (knobTravel * cssPerUnit())));
      releasing = false;
    }
    r.interact();
  });
  const end = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = !drag.moved && performance.now() - drag.t0 < 450 && e.type === 'pointerup';
    drag = null;
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    stage.style.cursor = '';
    if (tap) fullCycle();
    else {
      release();
      r.interact();
    }
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  /* ---- Keyboard -------------------------------------------------------------- */
  const isPress = (k: string) => k === 'ArrowDown' || k === ' ' || k === 'Spacebar';
  stage.addEventListener('keydown', (e) => {
    if (isPress(e.key)) {
      e.preventDefault();
      if (e.repeat || hold) return;
      takeOver();
      startFeed(r.calm());
      cycle = null;
      releasing = false;
      hold = true;
      holdT = 0;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      takeOver();
      release();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      fullCycle();
    }
  });
  const letGo = () => {
    if (!hold) return;
    hold = false;
    // A quick tap of the key still makes a whole stroke.
    if (holdT < 0.3 && p.x < CLOSED) cycle = { closedT: -1 };
    else release();
    r.interact();
  };
  stage.addEventListener('keyup', (e) => {
    if (isPress(e.key)) {
      e.preventDefault();
      letGo();
    }
  });
  stage.addEventListener('blur', letGo);
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="press"]').forEach(mountPress);
}
