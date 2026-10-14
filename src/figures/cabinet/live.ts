import { announcer, run, settle, spring, svgPoint, type Spring } from '../kit/live';
import { clipPath, drawerOrder, type CabinetLive } from './build';
import type { V2 } from '../kit/geo';

interface Cfg extends CabinetLive {
  pullMax: number;
  liftMax: number;
  sections: { label: string; cards: { slug: string; designation: string; code: string; items: number }[] }[];
}

function inside(p: V2, poly: V2[]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

const moved = (poly: V2[], d: V2): V2[] => poly.map(([x, y]) => [x + d[0], y + d[1]] as V2);

export function mountCabinet(root: HTMLElement): void {
  const cfg = JSON.parse(root.dataset.cfg ?? '{}') as Cfg;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const svg = root.querySelector<SVGSVGElement>('svg');
  const holder = root.querySelector<SVGGElement>('[data-drawers]');
  const readout = root.querySelector<HTMLElement>('[data-readout]');
  if (!stage || !svg || !holder) return;
  const say = announcer(root);

  const groups = [0, 1, 2, 3].map((i) => holder.querySelector<SVGGElement>(`[data-drawer="${i}"]`)!);
  const movers = groups.map((g) => g.querySelector<SVGGElement>('[data-move]')!);
  const clips = groups.map((g) => g.querySelector<SVGPathElement>('[data-clip]')!);
  const cardEls = groups.map((g) => cfg.sections[groups.indexOf(g)]!.cards.map((_, k) => g.querySelector<SVGGElement>(`[data-card="${k}"]`)!));

  const pulls: Spring[] = [0, 1, 2, 3].map((i) => spring(i === 0 ? cfg.pullMax : 0));
  const lifts: Spring[][] = cfg.sections.map((s, i) => s.cards.map((_, k) => spring(i === 0 && k === 0 ? cfg.liftMax : 0)));
  let open = 0;
  let card = 0; // -1 means none lifted
  let lastOrder = '';
  let lastText = '';

  const shown = (i: number) => pulls[i]!.x / cfg.pullMax;

  function text(): string {
    const s = cfg.sections[open]!;
    const c = card >= 0 ? s.cards[card] : undefined;
    return c ? `${s.label} · ${c.designation} · ${c.items} items` : `${s.label} · ${s.cards.length} ${s.cards.length === 1 ? 'card' : 'cards'}`;
  }

  function paint() {
    for (let i = 0; i < 4; i++) {
      const p = pulls[i]!.x;
      const t: V2 = [cfg.pull[0] * p, cfg.pull[1] * p];
      movers[i]!.setAttribute('transform', p > 0.01 ? `translate(${t[0].toFixed(2)} ${t[1].toFixed(2)})` : '');
      clips[i]!.setAttribute('d', clipPath(cfg.drawers[i]!.clip, cfg.pull, p));
      lifts[i]!.forEach((l, k) => {
        const el = cardEls[i]![k];
        if (!el) return;
        el.setAttribute('transform', l.x > 0.01 ? `translate(${(cfg.lift[0] * l.x).toFixed(2)} ${(cfg.lift[1] * l.x).toFixed(2)})` : '');
      });
    }
    const order = drawerOrder([0, 1, 2, 3].map(shown));
    const key = order.join('');
    if (key !== lastOrder) {
      lastOrder = key;
      for (const i of order) holder!.appendChild(groups[i]!);
    }
    const t = text();
    if (t !== lastText) {
      lastText = t;
      if (readout) readout.textContent = t;
    }
  }

  /** A card may only rise once its drawer is nearly out, as a real one would. */
  function frame(dt: number, calm: boolean): boolean {
    let moving = false;
    for (let i = 0; i < 4; i++) {
      const want = i === open ? cfg.pullMax : 0;
      moving = settle(pulls[i]!, want, dt, 0.16, calm) || moving;
      lifts[i]!.forEach((l, k) => {
        const ready = i === open && shown(i) > 0.92;
        const target = ready && k === card ? cfg.liftMax : 0;
        moving = settle(l, target, dt, 0.09, calm) || moving;
      });
    }
    paint();
    return moving;
  }

  // Tour: open each drawer in turn and lift each of its cards.
  const steps: { d: number; k: number; t: number }[] = [];
  cfg.sections.forEach((s, d) => {
    steps.push({ d, k: -1, t: 1.1 });
    s.cards.forEach((_, k) => steps.push({ d, k, t: 1.7 }));
  });
  const cycle = steps.reduce((n, s) => n + s.t, 0);
  function tour(t: number) {
    let k = t % cycle;
    for (const s of steps) {
      if (k < s.t) {
        open = s.d;
        card = s.k;
        return;
      }
      k -= s.t;
    }
  }

  const runner = run(root, { frame, tour });

  const describe = () => {
    const s = cfg.sections[open]!;
    const c = card >= 0 ? s.cards[card] : undefined;
    return c ? `${s.label} drawer, ${c.designation}, ${c.items} checklist items. Press Enter to open.` : `${s.label} drawer, ${s.cards.length} cards.`;
  };

  function choose(d: number, k: number) {
    const changed = d !== open || k !== card;
    open = d;
    card = Math.max(-1, Math.min(cfg.sections[d]!.cards.length - 1, k));
    runner.interact();
    if (changed) {
      stage!.setAttribute('aria-description', describe());
      say(describe());
    }
  }

  function hit(e: PointerEvent): { d: number; k: number; front: boolean } | null {
    const p = svgPoint(svg!, e);
    const pOpen = pulls[open]!.x;
    const dOpen: V2 = [cfg.pull[0] * pOpen, cfg.pull[1] * pOpen];
    const front = moved(cfg.drawers[open]!.front, dOpen);
    if (shown(open) > 0.9 && !inside(p, front)) {
      const cards = cfg.drawers[open]!.cards;
      for (let k = 0; k < cards.length; k++) {
        const l = lifts[open]![k]!.x;
        const poly = moved(cards[k]!, [dOpen[0] + cfg.lift[0] * l, dOpen[1] + cfg.lift[1] * l]);
        if (inside(p, poly)) return { d: open, k, front: false };
      }
    }
    for (const i of [...drawerOrder([0, 1, 2, 3].map(shown))].reverse()) {
      const pi = pulls[i]!.x;
      if (inside(p, moved(cfg.drawers[i]!.front, [cfg.pull[0] * pi, cfg.pull[1] * pi]))) return { d: i, k: -1, front: true };
    }
    return null;
  }

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const h = hit(e);
    stage.style.cursor = h ? 'pointer' : '';
    if (h && !h.front) choose(h.d, h.k);
  });

  stage.addEventListener('click', (e) => {
    const h = hit(e as PointerEvent);
    if (!h) return;
    if (h.front) {
      if (h.d !== open) choose(h.d, 0);
      return;
    }
    if (h.k === card && shown(open) > 0.9) {
      const slug = cfg.sections[open]!.cards[card]!.slug;
      window.location.href = `/${slug}`;
    } else choose(h.d, h.k);
  });

  stage.addEventListener('keydown', (e) => {
    const n = cfg.sections[open]!.cards.length;
    if (e.key === 'ArrowRight') choose((open + 1) % 4, 0);
    else if (e.key === 'ArrowLeft') choose((open + 3) % 4, 0);
    else if (e.key === 'ArrowDown') choose(open, card < 0 ? 0 : Math.min(n - 1, card + 1));
    else if (e.key === 'ArrowUp') choose(open, card <= 0 ? 0 : card - 1);
    else if (e.key === 'Home') choose(open, 0);
    else if (e.key === 'End') choose(open, n - 1);
    else if (e.key === 'Enter' || e.key === ' ') {
      const c = card >= 0 ? cfg.sections[open]!.cards[card] : undefined;
      if (c) window.location.href = `/${c.slug}`;
    } else return;
    e.preventDefault();
  });

  stage.addEventListener('focus', () => say(describe()));
}

export function mountAll(): void {
  document.querySelectorAll<HTMLElement>('[data-fig="cabinet"]').forEach(mountCabinet);
}
