/**
 * Calendar maths for the key-dates ruler and the schedule. Dates are ISO
 * strings read as UTC midnight, so a reader's time zone never moves a date.
 * No value imports: client scripts load this directly.
 */
export interface Span {
  a: number;
  b: number;
}

const DAY = 86_400_000;
export const ms = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
export const isoOf = (t: number): string => new Date(t).toISOString().slice(0, 10);

/** The ruler covers every date and today, with a margin either side. */
export function rulerSpan(dates: string[], today: string): Span {
  const all = [...dates, today].map(ms);
  const a = Math.min(...all);
  const b = Math.max(...all);
  const pad = Math.max((b - a) * 0.04, 45 * DAY);
  return { a: a - pad, b: b + pad };
}

/** Position along the ruler, 0 to 100. */
export const datePos = (iso: string, s: Span): number => Math.max(0, Math.min(100, ((ms(iso) - s.a) / (s.b - s.a)) * 100));

/** Year ticks, at most seven of them. */
export function rulerTicks(s: Span): { pos: number; label: string }[] {
  const y0 = new Date(s.a).getUTCFullYear() + 1;
  const y1 = new Date(s.b).getUTCFullYear();
  const step = [1, 2, 5, 10].find((k) => Math.floor((y1 - y0) / k) + 1 <= 7) ?? 10;
  const out: { pos: number; label: string }[] = [];
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
    out.push({ pos: datePos(`${y}-01-01`, s), label: String(y) });
  }
  return out;
}

/** "3 years ago", "in 14 months", "today". */
export function since(iso: string, today: string): string {
  const d = Math.round((ms(iso) - ms(today)) / DAY);
  if (d === 0) return 'Today';
  const n = Math.abs(d);
  const unit = (k: number, w: string) => `${k} ${w}${k === 1 ? '' : 's'}`;
  const text =
    n < 45 ? unit(n, 'day') : n < 700 ? unit(Math.round(n / 30.44), 'month') : unit(Math.round(n / 365.25), 'year');
  return d < 0 ? `${text} ago` : `in ${text}`;
}

export const addDays = (iso: string, days: number): string => isoOf(ms(iso) + Math.round(days) * DAY);
export const daysBetween = (a: string, b: string): number => Math.round((ms(b) - ms(a)) / DAY);

/** 12 May 2027 */
export const longDay = (iso: string): string =>
  new Date(ms(iso)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('Sept', 'Sep');
