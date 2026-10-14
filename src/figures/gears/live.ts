import { announcer, ease, run, settle, spring, svgPoint } from '../kit/live';
import { DEG } from '../kit/geo';
import { ND, camera, crankAt, lamAt, leafSvg, readoutOf, spokenOf, type GearLive } from './build';

interface Cfg extends GearLive {
  rest: number;
  step: number;
  big: number;
  min: number;
  max: number;
}

const TAU = Math.PI * 2;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const snap = (t: number) => Math.round(t * ND) / ND;

export function mountGears(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as Cfg;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const handle = root.querySelector<SVGGElement>('[data-handle]');
  const lever = root.querySelector<SVGGElement>('[data-lever]');
  const leaf = root.querySelector<SVGGElement>('[data-leaf]');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  if (!stage || !svg || !handle) return;

  const c = camera();
  const say = announcer(root);
  const rots = new Map<string, Element[]>();
  const grads = new Map<string, Element[]>();
  svg.querySelectorAll('[data-rot]').forEach((el) => {
    const k = el.getAttribute('data-rot')!;
    rots.set(k, [...(rots.get(k) ?? []), el]);
  });
  svg.querySelectorAll('[data-rotg]').forEach((el) => {
    const k = el.getAttribute('data-rotg')!;
    grads.set(k, [...(grads.get(k) ?? []), el]);
  });

  const v = spring(cfg.rest);
  let target = cfg.rest;
  let tau = 0.12;
  let coasting = false;
  let vel = 0;
  let lastText = '';
  let lastLam = NaN;
  const clamp = (t: number) => Math.max(cfg.min, Math.min(cfg.max, t));

  function setRot(key: string, deg: number) {
    const ctr = cfg.centres[key];
    if (!ctr) return;
    const d = deg % 360;
    const t = `rotate(${d.toFixed(2)} ${ctr[0]} ${ctr[1]})`;
    const b = `rotate(${(-d).toFixed(2)} ${ctr[0]} ${ctr[1]})`;
    rots.get(key)?.forEach((el) => el.setAttribute('transform', t));
    grads.get(key)?.forEach((el) => el.setAttribute('gradientTransform', b));
  }

  const h0 = crankAt(0);
  function paint() {
    const a = v.x;
    const deg = a * 360;
    setRot('d', deg);
    setRot('arm', deg);
    cfg.ratios.forEach((r, i) => {
      setRot(`o${i}`, -deg * r);
      setRot(`p${i}`, -deg * r);
    });
    const h = crankAt(a);
    handle!.setAttribute('transform', `translate(${(c.s * (h[0] - h0[0])).toFixed(2)} ${(-c.s * (h[1] - h0[1])).toFixed(2)})`);
    const lam = lamAt(cfg.detent, a);
    if (Math.abs(lam - lastLam) > 2e-5) {
      lastLam = lam;
      lever?.setAttribute('transform', `rotate(${(-(lam - cfg.lam0) / DEG).toFixed(3)} ${cfg.lever[0]} ${cfg.lever[1]})`);
      if (leaf) leaf.innerHTML = leafSvg(c, lam);
    }
    const text = readoutOf(a);
    if (text !== lastText) {
      lastText = text;
      if (readout) readout.textContent = text;
    }
  }

  function commit() {
    const t = snap(target);
    stage!.setAttribute('aria-valuenow', String(Math.round(t * 100) / 100));
    stage!.setAttribute('aria-valuetext', spokenOf(t));
    say(spokenOf(t));
  }

  // Tour: from wherever the crank was left, ease back to the rest pose, then
  // a slow turn forward, a pause, and the same turn back.
  const RUN = 6.5;
  const HOLD = 1.6;
  const shape = (k: number) => {
    if (k < 0.6) return 0;
    k -= 0.6;
    if (k < RUN) return ease(k / RUN);
    k -= RUN;
    if (k < HOLD) return 1;
    k -= HOLD;
    if (k < RUN) return 1 - ease(k / RUN);
    return 0;
  };
  const CYCLE = 0.6 + RUN + HOLD + RUN + HOLD;
  let tourClock = 0;
  let tourFrom = cfg.rest;
  let homing = 0;
  let lastTour = 0;

  const runner = run(root, {
    frame(dt, calm) {
      let moving = false;
      if (coasting) {
        if (calm) {
          coasting = false;
          target = snap(target);
        } else {
          target = clamp(target + vel * dt);
          vel *= Math.exp(-dt / 0.34);
          if (Math.abs(vel) < 0.05 || target === cfg.min || target === cfg.max) {
            coasting = false;
            target = snap(target);
            tau = 0.14;
            commit();
          }
          moving = true;
        }
      }
      moving = settle(v, target, dt, tau, calm) || moving;
      paint();
      return moving;
    },
    tour(_t, dt) {
      const now = performance.now();
      if (now - lastTour > 250) {
        // Resumed after the reader let go.
        tourClock = 0;
        tourFrom = snap(target);
        homing = Math.max(1.2, Math.abs(tourFrom - cfg.rest) * 1.6);
        if (Math.abs(tourFrom - cfg.rest) < 1e-3) homing = 0;
      }
      lastTour = now;
      coasting = false;
      tau = 0.12;
      tourClock += dt;
      if (tourClock < homing) {
        target = tourFrom + (cfg.rest - tourFrom) * ease(tourClock / homing);
        return;
      }
      target = cfg.rest + shape((tourClock - homing) % CYCLE);
    },
  });

  /* ---- Pointer ---------------------------------------------------------- */
  const cssPerUnit = () => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  const gripAt = (t: number): [number, number] => [
    cfg.grip[0] + cfg.crankPx * Math.sin(t * TAU),
    cfg.grip[1] - cfg.crankPx * Math.cos(t * TAU),
  ];
  const angleOf = (e: PointerEvent) => {
    const [x, y] = svgPoint(svg, e);
    return Math.atan2(x - cfg.grip[0], -(y - cfg.grip[1]));
  };
  const onHandle = (e: PointerEvent) => {
    const [x, y] = svgPoint(svg, e);
    const g = gripAt(v.x);
    return Math.hypot(x - g[0], y - g[1]) * cssPerUnit() < 28;
  };

  // A touch that starts on the grip turns the crank in any direction, so the
  // page must not take it for a scroll. Elsewhere a sideways drag turns it.
  const gripHit = root.querySelector<SVGCircleElement>('[data-grip]');
  if (gripHit) gripHit.style.touchAction = 'none';
  const sizeGrip = () => gripHit?.setAttribute('r', String(Math.max(14, 26 / Math.max(0.2, cssPerUnit()))));
  sizeGrip();
  window.addEventListener('resize', sizeGrip);

  let mode: 'crank' | 'slide' | null = null;
  let lastAng = 0;
  let lastX = 0;
  let lastT = 0;
  let lastTarget = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    mode = onHandle(e) ? 'crank' : 'slide';
    lastAng = angleOf(e);
    lastX = e.clientX;
    lastT = e.timeStamp;
    if (runner.touring()) target = v.x;
    lastTarget = target;
    coasting = false;
    vel = 0;
    tau = 0.07;
    stage.setPointerCapture(e.pointerId);
    stage.style.cursor = 'grabbing';
    runner.interact();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!mode) {
      if (e.pointerType === 'mouse') stage.style.cursor = onHandle(e) ? 'grab' : 'ew-resize';
      return;
    }
    if (mode === 'crank') {
      const a = angleOf(e);
      target = clamp(target + wrap(a - lastAng) / TAU);
      lastAng = a;
    } else {
      // One turn for about two thirds of the drawing's width.
      const turnPx = svg.getBoundingClientRect().width * 0.62;
      target = clamp(target + (e.clientX - lastX) / turnPx);
      lastX = e.clientX;
    }
    const dt = Math.max(1, e.timeStamp - lastT) / 1000;
    const inst = (target - lastTarget) / dt;
    vel = vel * 0.6 + inst * 0.4;
    lastT = e.timeStamp;
    lastTarget = target;
    runner.interact();
  });
  const end = (e: PointerEvent) => {
    if (!mode) return;
    mode = null;
    stage.style.cursor = '';
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    // A flick coasts and comes to rest in the detent; a slow release seats at once.
    if (e.timeStamp - lastT > 80) vel = 0;
    vel = Math.max(-2.4, Math.min(2.4, vel));
    if (Math.abs(vel) > 0.25 && !runner.calm()) {
      coasting = true;
      tau = 0.08;
    } else {
      target = snap(target);
      tau = 0.14;
      commit();
    }
    runner.interact();
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  /* ---- Keys -------------------------------------------------------------- */
  stage.addEventListener('keydown', (e) => {
    const from = runner.touring() || coasting ? snap(v.x) : target;
    const step = e.shiftKey ? cfg.big : cfg.step;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.floor(from / step + 1e-6) * step + step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.ceil(from / step - 1e-6) * step - step;
    else if (e.key === 'PageUp') next = from + cfg.big;
    else if (e.key === 'PageDown') next = from - cfg.big;
    else if (e.key === 'Home') next = 0;
    if (next === null) return;
    e.preventDefault();
    coasting = false;
    tau = 0.16;
    target = clamp(snap(next));
    runner.interact();
    commit();
  });
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="gears"]').forEach(mountGears);
}
