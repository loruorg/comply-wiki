export const SITE = {
  name: 'comply.wiki',
  url: 'https://comply.wiki',
  title: 'Compliance quick reference for SaaS companies',
  description:
    'The compliance frameworks SaaS companies get asked for, each laid out the same way: whether it binds you, the full checklist, what it costs. Free and ungated.',
  /** Bumped when the content set changes materially. Shown in running heads. */
  revision: '2026-12',
  /** Where readers send corrections and questions. Shown on /about, /privacy and /terms. */
  corrections: 'corrections@comply.wiki',
  /** The public source repository. Linked from the footer. */
  repo: 'https://github.com/loruorg/comply-wiki',
  /** The company named on the legal pages. */
  operator: 'Internet Technology Services LLC',
} as const;

export type IconName =
  | 'check'
  | 'chevron-right'
  | 'list'
  | 'close'
  | 'arrow-right'
  | 'printer'
  | 'link'
  | 'external'
  | 'reset'
  | 'search'
  | 'share'
  | 'copy';

const UTC = { timeZone: 'UTC' } as const;
const d = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** 7 August 2026 */
export const longDate = (iso: string): string =>
  d(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', ...UTC });

/** 07 AUG 2026, the way a handbook stamps a revision. */
export const stampDate = (iso: string): string =>
  d(iso)
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', ...UTC })
    .toUpperCase()
    .replace('SEPT', 'SEP');

/** Aug 2026 */
export const monthYear = (iso: string): string => d(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', ...UTC });

export const abs = (path: string): string => new URL(path, SITE.url).href;
