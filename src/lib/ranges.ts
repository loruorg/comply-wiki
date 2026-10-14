import type { Framework, SpecKey } from '@/data/types';

/**
 * Numeric ranges read from the spec strings, for the comparison charts. The
 * strings stay the source of truth; this only parses them, and fails the build
 * on a value it cannot read, so a new framework can never be charted wrong.
 */
export interface Range {
  lo: number;
  hi: number;
  /** The top of the range is open ("$250k+"). */
  open: boolean;
  /** The bottom is zero or "days", below the chart's floor. */
  floor: boolean;
}

const MONTHS: Record<string, number> = { day: 1 / 30, days: 1 / 30, week: 12 / 52, weeks: 12 / 52, month: 1, months: 1 };

export function monthsRange(v: string): Range {
  const days = /^Days to (\d+(?:\.\d+)?) (months?|weeks?)$/i.exec(v);
  if (days) return { lo: 0.25, hi: Number(days[1]) * MONTHS[days[2]!.toLowerCase()]!, open: false, floor: true };
  const m = /^(\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) (days?|weeks?|months?)$/i.exec(v);
  if (!m) throw new Error(`Cannot chart time value "${v}"`);
  const k = MONTHS[m[3]!.toLowerCase()]!;
  return { lo: Number(m[1]) * k, hi: Number(m[2]) * k, open: false, floor: false };
}

function money(s: string): number {
  const m = /^\$(\d+(?:\.\d+)?)(k|m)?$/i.exec(s);
  if (!m) throw new Error(`Cannot chart amount "${s}"`);
  const unit = m[2]?.toLowerCase() === 'm' ? 1e6 : m[2]?.toLowerCase() === 'k' ? 1e3 : 1;
  return Number(m[1]) * unit;
}

export function costRange(v: string): Range {
  const m = /^(\$[\d.]+[km]?) to (\$[\d.]+[km]?)(\+)?$/i.exec(v);
  if (!m) throw new Error(`Cannot chart cost value "${v}"`);
  const lo = money(m[1]!);
  return { lo: Math.max(lo, 1000), hi: money(m[2]!), open: !!m[3], floor: lo < 1000 };
}

export const specValue = (f: Framework, k: SpecKey): string => f.spec.find((r) => r.key === k)?.value ?? '';
