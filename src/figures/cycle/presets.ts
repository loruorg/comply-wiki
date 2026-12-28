import type { CycleCfg } from './build';

export interface CyclePreset {
  cfg: CycleCfg;
  /** Procedure on the framework page this figure sits in. */
  procedure: string;
  title: string;
  label: string;
  caption: string;
  /** Month drawn at rest and without script. */
  rest: number;
  /** One per event: what is ahead, and what it says on the month itself. */
  events: { next: string; due: string }[];
}

const threeYears = (id: string): CycleCfg => ({
  id,
  section: 'attest',
  span: 36,
  majorEvery: 6,
  events: [
    { at: 12, card: 'AUDIT 1' },
    { at: 24, card: 'AUDIT 2' },
    { at: 36, card: 'RENEW' },
  ],
});

const threeYearEvents = [
  { next: 'surveillance audit 1', due: 'surveillance audit 1 due' },
  { next: 'surveillance audit 2', due: 'surveillance audit 2 due' },
  { next: 'expiry', due: 'the certificate expires' },
];

/** One time switch, set to each certificate. Every setting comes from the page it sits on. */
export const CYCLES: Record<string, CyclePreset> = {
  'iso-27001': {
    cfg: threeYears('iso-27001'),
    procedure: 'certification',
    title: 'Three years, three audits',
    label: 'ISO 27001 certificate cycle, month 0 to 36. Surveillance audits fall due by month 12 and around month 24. The certificate expires at month 36.',
    caption:
      'One turn of the wheel is one certificate. The first surveillance audit is due within 12 months of the certification decision and the second in the next calendar year. The recertification audit must finish before month 36, or the certificate lapses.',
    rest: 7,
    events: threeYearEvents,
  },
  'iso-27701': {
    cfg: threeYears('iso-27701'),
    procedure: 'pims-certification',
    title: 'Three years, three audits',
    label: 'ISO 27701 certificate cycle, month 0 to 36. Surveillance audits fall in years one and two. The certificate expires at month 36.',
    caption:
      'One turn of the wheel is one certificate, on the same cycle as ISO 27001. If you hold both, put them on one audit programme so that each visit covers the two.',
    rest: 7,
    events: threeYearEvents,
  },
  hitrust: {
    cfg: {
      id: 'hitrust',
      section: 'attest',
      span: 24,
      majorEvery: 6,
      events: [
        { at: 12, card: 'INTERIM' },
        { at: 24, card: 'RENEW' },
      ],
      window: [9, 12],
    },
    procedure: 'hitrust-run',
    title: 'The two years of an r2',
    label: 'HITRUST r2 certificate cycle, month 0 to 24. The interim assessment is due in the 90 days before month 12. The certificate expires at month 24.',
    caption:
      'One turn of the wheel is one r2 certificate. The shaded arc is the 90 days in which the interim assessment must be submitted. If you miss it, HITRUST can suspend the certificate. An e1 or i1 lasts one year and has no interim.',
    rest: 5,
    events: [
      { next: 'the interim deadline', due: 'interim assessment due' },
      { next: 'expiry', due: 'the certificate expires' },
    ],
  },
};
