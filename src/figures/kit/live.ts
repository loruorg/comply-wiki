/**
 * Live behaviour shared by every figure: one time-based loop per figure, an
 * idle tour that plays when nobody is touching it, and a full stop when the
 * figure is offscreen, the tab is hidden, or the reader asks for less motion.
 * Parts never jump: input sets a target and the part follows it.
 */

export interface Spring {
  x: number;
  v: number;
}

export const spring = (x = 0): Spring => ({ x, v: 0 });

/**
 * Critically damped follow with time constant `tau` seconds. Velocity stays
 * continuous, so a new target mid-flight bends the motion instead of kinking
 * it. Returns true while still moving.
 */
export function settle(s: Spring, target: number, dt: number, tau: number, calm: boolean): boolean {
  if (calm) {
    s.x = target;
    s.v = 0;
    return false;
  }
  const w = 1 / tau;
  const steps = 4;
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (w * w * (target - s.x) - 2 * w * s.v) * h;
    s.x += s.v * h;
  }
  if (Math.abs(target - s.x) < 1e-4 && Math.abs(s.v) < 1e-4) {
    s.x = target;
    s.v = 0;
    return false;
  }
  return true;
}

/** Under-damped spring for parts that really are springy. */
export function bounce(s: Spring, target: number, dt: number, k: number, c: number, calm: boolean): boolean {
  if (calm) {
    s.x = target;
    s.v = 0;
    return false;
  }
  const steps = Math.max(1, Math.ceil(dt * 240));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (k * (target - s.x) - c * s.v) * h;
    s.x += s.v * h;
  }
  if (Math.abs(target - s.x) < 5e-4 && Math.abs(s.v) < 5e-4) {
    s.x = target;
    s.v = 0;
    return false;
  }
  return true;
}

export const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export interface Driver {
  /** Advances one frame. Returns true while anything is still moving. */
  frame(dt: number, calm: boolean): boolean;
  /** Called each frame of the idle tour with the tour clock in seconds. */
  tour?(t: number, dt: number): void;
}

export interface Runner {
  /** Wakes the loop after a target changed. */
  kick(): void;
  /** Marks reader input: stops the tour and schedules it to resume. */
  interact(): void;
  calm(): boolean;
  touring(): boolean;
}

const IDLE_START = 1400;
const IDLE_RESUME = 3600;

export function run(root: HTMLElement, d: Driver): Runner {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let last = 0;
  let visible = false;
  let touring = false;
  let clock = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let started = false;
  let interacted = false;

  const calm = () => mq.matches;

  function tick(now: number) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    if (touring && d.tour) {
      clock += dt;
      d.tour(clock, dt);
    }
    const moving = d.frame(dt, calm());
    if (visible && !document.hidden && (moving || touring)) raf = requestAnimationFrame(tick);
    else {
      raf = 0;
      last = 0;
    }
  }

  function kick() {
    if (!raf && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  function scheduleTour(delay: number) {
    clearTimeout(timer);
    if (!d.tour || calm()) return;
    timer = setTimeout(() => {
      touring = true;
      kick();
    }, delay);
  }

  function interact() {
    interacted = true;
    touring = false;
    scheduleTour(IDLE_RESUME);
    kick();
  }

  const io = new IntersectionObserver(
    (entries) => {
      const e = entries[entries.length - 1];
      if (!e) return;
      visible = e.isIntersecting;
      if (visible) {
        if (!started) {
          started = true;
          // A reader who acted before the figure was reported visible has
          // already scheduled the tour's later start; do not undercut it.
          if (!interacted) scheduleTour(IDLE_START);
        }
        kick();
      }
    },
    { rootMargin: '120px 0px' },
  );
  io.observe(root);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    } else kick();
  });

  mq.addEventListener('change', () => {
    if (calm()) {
      touring = false;
      clearTimeout(timer);
    } else scheduleTour(IDLE_RESUME);
    kick();
  });

  // The figure is drawn once even before it scrolls into view, so a reader
  // who arrives by anchor never sees a half-set pose.
  d.frame(1, true);

  return { kick, interact, calm, touring: () => touring };
}

/** Pointer position in the SVG's own user units. */
export function svgPoint(svg: SVGSVGElement, e: PointerEvent): [number, number] {
  const r = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const sx = vb.width / r.width;
  const sy = vb.height / r.height;
  return [vb.x + (e.clientX - r.left) * sx, vb.y + (e.clientY - r.top) * sy];
}

/** Announces a phase change to assistive technology, never per frame. */
export function announcer(root: HTMLElement): (text: string) => void {
  const el = root.querySelector<HTMLElement>('[data-live]');
  let lastText = '';
  let t: ReturnType<typeof setTimeout> | undefined;
  return (text: string) => {
    if (!el || text === lastText) return;
    clearTimeout(t);
    t = setTimeout(() => {
      lastText = text;
      el.textContent = text;
    }, 700);
  };
}
