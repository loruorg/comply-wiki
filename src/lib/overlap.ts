import { CONTROLS, type SharedControl } from '@/data/crosswalk';
import { frameworks } from '@/data/frameworks';
import type { Framework } from '@/data/types';

/** Overlap between frameworks, counted from the crosswalk. */
export const cites = (c: SharedControl, slug: string): boolean => c.maps.some((m) => m.slug === slug);
export const controlsOf = (slug: string): SharedControl[] => CONTROLS.filter((c) => cites(c, slug));

export interface Pair {
  /** The framework you have. */
  from: Framework;
  /** The framework you add. */
  to: Framework;
  /** Controls the added framework cites that the first one already covers. */
  covered: number;
  /** All shared controls the added framework cites. */
  of: number;
}

export const pair = (from: Framework, to: Framework): Pair => {
  const target = controlsOf(to.slug);
  return { from, to, covered: target.filter((c) => cites(c, from.slug)).length, of: target.length };
};

/** Every framework you could add after this one, the best covered first. */
export const addedAfter = (slug: string): (Pair & { missing: SharedControl[] })[] => {
  const from = frameworks.find((f) => f.slug === slug)!;
  return frameworks
    .filter((f) => f.slug !== slug)
    .map((to) => ({ ...pair(from, to), missing: controlsOf(to.slug).filter((c) => !cites(c, slug)) }))
    .sort((a, b) => a.missing.length - b.missing.length || b.of - a.of);
};

export const byReach = (): SharedControl[] => [...CONTROLS].sort((a, b) => b.maps.length - a.maps.length);

/** The matrix as rows for a CSV file: the share of the column's controls that the row covers. */
export const overlapRows = (): string[][] => [
  ['You have \\ you add', ...frameworks.map((f) => f.designation)],
  ...frameworks.map((from) => [
    from.designation,
    ...frameworks.map((to) => {
      const p = pair(from, to);
      return `${p.covered} of ${p.of}`;
    }),
  ]),
];
