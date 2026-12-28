import type { Channel } from './build';

/**
 * An example profile. The outcome counts are the subcategories CSF 2.0 gives
 * each function, 106 in all; the met and target figures are illustrative and
 * the caption says so.
 */
export const PROFILE: Channel[] = [
  { code: 'GV', name: 'GOVERN', of: 31, met: 12, target: 22 },
  { code: 'ID', name: 'IDENTIFY', of: 21, met: 11, target: 17 },
  { code: 'PR', name: 'PROTECT', of: 22, met: 15, target: 20 },
  { code: 'DE', name: 'DETECT', of: 11, met: 3, target: 9 },
  { code: 'RS', name: 'RESPOND', of: 13, met: 6, target: 11 },
  { code: 'RC', name: 'RECOVER', of: 8, met: 2, target: 6 },
];

export const gapOf = (c: Pick<Channel, 'met' | 'target'>): number => Math.max(0, c.target - c.met);

/** The gap in one line: how many outcomes are left, and which function has most of them. */
export function summary(channels: Channel[]): { text: string; spoken: string } {
  const total = channels.reduce((n, c) => n + gapOf(c), 0);
  if (total === 0) return { text: 'No gap · target met', spoken: 'No gap. The current profile meets the target.' };
  const widest = channels.reduce((a, b) => (gapOf(b) > gapOf(a) ? b : a));
  return {
    text: `Gap ${total} outcomes · most in ${widest.name}`,
    spoken: `The gap is ${total} outcomes. ${widest.name} has the most, ${gapOf(widest)}.`,
  };
}
