export interface CycleLive {
  span: number;
  rest: number;
  hub: [number, number];
  /** Screen travel of a card, in SVG units. */
  drop: number;
  events: { at: number; next: string; due: string }[];
}

const months = (n: number) => `${n} month${n === 1 ? '' : 's'}`;

/** What a month on the wheel means, for the readout and for assistive technology. */
export function phase(cfg: Pick<CycleLive, 'events'>, n: number): { text: string; spoken: string } {
  const due = cfg.events.find((e) => e.at === n);
  const next = cfg.events.find((e) => e.at > n);
  const state = due ? due.due : next ? `${months(next.at - n)} to ${next.next}` : '';
  return { text: `Month ${n} · ${state}`, spoken: `Month ${n}: ${state}.` };
}
