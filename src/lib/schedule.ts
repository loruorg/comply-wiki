import type { Milestone, Phase } from '@/data/types';

/**
 * The schedule figure lays phases out in groups: a phase starts when every
 * phase before it has ended, unless it runs alongside the one before. Both
 * cases are laid out, fast (every phase at its low) and slow (at its high).
 * No value imports, so scripts/validate-data.mjs can load this under plain Node.
 */
export type Pair = [number, number];

export interface Placed {
  phase: Phase;
  start: Pair;
  end: Pair;
}

export function layout(phases: Phase[]): { placed: Placed[]; total: Pair } {
  let head: Pair = [0, 0];
  let reach: Pair = [0, 0];
  const placed = phases.map((phase, i) => {
    if (i === 0 || !phase.alongside) head = [reach[0], reach[1]];
    const end: Pair = [head[0] + phase.weeks[0], head[1] + phase.weeks[1]];
    reach = [Math.max(reach[0], end[0]), Math.max(reach[1], end[1])];
    return { phase, start: [head[0], head[1]] as Pair, end };
  });
  return { placed, total: reach };
}

export const WEEKS_PER_MONTH = 52 / 12;

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** "3 to 5 weeks", "7 to 10 months": the unit a reader would say aloud. */
export function span(lo: number, hi: number): string {
  const m = (w: number) => Math.round((w / WEEKS_PER_MONTH) * 2) / 2;
  if (lo === 0) return `Up to ${hi <= 12 ? plural(hi, 'week') : plural(m(hi), 'month')}`;
  if (hi <= 12) return lo === hi ? plural(hi, 'week') : `${lo} to ${plural(hi, 'week')}`;
  const a = m(lo);
  const b = m(hi);
  if (lo < 6) return `${plural(lo, 'week')} to ${plural(b, 'month')}`;
  return a === b ? plural(b, 'month') : `${a} to ${plural(b, 'month')}`;
}

/** Axis ticks for a schedule `max` weeks long: weeks when short, months when long. */
export function axisTicks(max: number): { w: number; label: string }[] {
  const out: { w: number; label: string }[] = [];
  if (max <= 14) {
    const step = max <= 7 ? 1 : 2;
    for (let k = 0; k <= max + 1e-6; k += step) out.push({ w: k, label: k === 0 ? '0' : `${k} wk` });
    return out;
  }
  const months = max / WEEKS_PER_MONTH;
  const step = [1, 2, 3, 6, 12].find((s) => months / s <= 7) ?? 12;
  for (let k = 0; k <= months + 1e-6; k += step) out.push({ w: k * WEEKS_PER_MONTH, label: k === 0 ? '0' : `${k} mo` });
  return out;
}

/**
 * Problems with a framework's schedule and milestones, as messages. `months`
 * is spec timeToFirst parsed by monthsRange. Empty means it passes.
 */
export function scheduleProblems(
  phases: Phase[],
  months: { lo: number; hi: number; floor: boolean },
  procedures: string[],
): string[] {
  const out: string[] = [];
  if (phases.length < 2 || phases.length > 7) out.push(`schedule has ${phases.length} phases; use 2 to 7`);
  if (phases[0]?.alongside) out.push('first phase cannot run alongside');
  for (const p of phases) {
    if (!(p.weeks[0] >= 0 && p.weeks[1] >= p.weeks[0])) out.push(`phase "${p.label}" weeks must be low <= high`);
    if (p.procedure && !procedures.includes(p.procedure)) out.push(`phase "${p.label}" names unknown procedure "${p.procedure}"`);
    if (p.label.length > 32) out.push(`phase label too long (${p.label.length} > 32): "${p.label}"`);
  }
  const { total } = layout(phases);
  const lo = total[0] / WEEKS_PER_MONTH;
  const hi = total[1] / WEEKS_PER_MONTH;
  const loOk = months.floor ? lo <= 1 : Math.abs(lo - months.lo) <= Math.max(0.5, months.lo * 0.2);
  const hiOk = Math.abs(hi - months.hi) <= Math.max(0.5, months.hi * 0.15);
  if (!loOk || !hiOk) {
    out.push(
      `schedule totals ${lo.toFixed(1)} to ${hi.toFixed(1)} months; spec timeToFirst says ${months.lo.toFixed(1)} to ${months.hi.toFixed(1)}`,
    );
  }
  return out;
}

export function milestoneProblems(list: Milestone[]): string[] {
  const out: string[] = [];
  if (list.length < 3 || list.length > 7) out.push(`${list.length} milestones; use 3 to 7`);
  list.forEach((m, i) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(m.date) || Number.isNaN(Date.parse(m.date))) out.push(`milestone date "${m.date}" is not YYYY-MM-DD`);
    if (i > 0 && m.date < list[i - 1]!.date) out.push(`milestone "${m.label}" is out of order`);
    if (m.label.length > 60) out.push(`milestone label too long (${m.label.length} > 60): "${m.label}"`);
  });
  return out;
}
