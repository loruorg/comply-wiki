import type { TimerCfg } from './build';

/**
 * Every clock on the site is the same instrument set to a different
 * regulation, which is the site's claim in miniature: one shape, read the
 * same way everywhere. Each setting comes from the page it sits on.
 */
export interface TimerPreset {
  cfg: TimerCfg;
  /** Procedure on the framework page this clock sits beside. */
  procedure: string;
  title: string;
  label: string;
  caption: string;
  step: number;
  big: number;
  /** Pose drawn at rest and without script: a clock part-way through. */
  rest: number;
  soft?: number;
  elapsed: string;
  left: string;
  leftSoft?: string;
  over: string;
  /** Readout on the deadline itself. */
  at: string;
  sayElapsed: string;
  sayLeft: string;
  sayLeftSoft?: string;
  sayOver: string;
}

export const TIMERS: Record<string, TimerPreset> = {
  gdpr: {
    cfg: {
      span: 96,
      limit: 72,
      unit: 'h',
      minorEvery: 2,
      midEvery: 6,
      majorEvery: 12,
      caution: [24, 48],
      placard: 'GDPR  ART. 33(1)',
      section: 'privacy',
    },
    procedure: 'breach',
    title: 'The 72-hour clock',
    label: 'Breach notification clock, 0 to 96 hours. The deadline to notify the supervisory authority is 72 hours.',
    caption:
      'The clock starts on awareness and runs through weekends. The red radial is the deadline for notifying the supervisory authority; the amber arc is the 24 to 48 hours customer DPAs commonly give a processor. A late notification must give reasons for the delay.',
    step: 1,
    big: 6,
    rest: 30,
    elapsed: 'T+{n} h',
    left: '{n} h to notify',
    over: '{n} h late',
    at: 'notify now',
    sayElapsed: '{n} hours since awareness',
    sayLeft: '{n} hours left to notify the supervisory authority',
    sayOver: '{n} hours past the deadline, so the notification must give reasons for the delay',
  },
  hipaa: {
    cfg: {
      span: 80,
      limit: 60,
      unit: 'd',
      minorEvery: 1,
      midEvery: 5,
      majorEvery: 10,
      caution: [1, 15],
      placard: '45 CFR 164.410',
      section: 'sector',
    },
    procedure: 'breach-hipaa',
    title: 'The 60-day ceiling',
    label: 'Business associate breach clock, 0 to 80 days. The regulation allows at most 60 calendar days to notify the covered entity.',
    caption:
      'The clock starts on discovery, which includes what any employee knew or should have known. You must tell the covered entity without unreasonable delay, and the red radial is the regulation’s 60-calendar-day ceiling; the amber arc is the 1 to 15 days a BAA commonly sets instead, which is the deadline you will actually be held to.',
    step: 1,
    big: 5,
    rest: 12,
    elapsed: 'Day {n}',
    left: '{n} days to the ceiling',
    over: '{n} days past the ceiling',
    at: 'ceiling reached',
    sayElapsed: 'Day {n} since discovery',
    sayLeft: '{n} days left before the 60-day ceiling, though your BAA is probably shorter',
    sayOver: '{n} days past the 60-day ceiling',
  },
  ccpa: {
    cfg: {
      span: 100,
      limit: 90,
      unit: 'd',
      minorEvery: 1,
      midEvery: 5,
      majorEvery: 10,
      caution: [45, 90],
      soft: 45,
      placard: 'CCPA  1798.130',
      section: 'privacy',
    },
    procedure: 'rights-mechanics',
    title: 'The 45-day response clock',
    label: 'Consumer request clock, 0 to 100 days. A response is due in 45 days, or 90 with one extension.',
    caption:
      'The clock starts when the request arrives, and time spent verifying the consumer counts against it. A response is due in 45 days; the amber arc is the single 45-day extension, which needs notice to the consumer, and the red radial is the 90-day maximum.',
    step: 1,
    big: 5,
    rest: 31,
    soft: 45,
    elapsed: 'Day {n}',
    left: '{n} days to respond',
    leftSoft: 'extended · {n} days left',
    over: '{n} days late',
    at: 'last day to respond',
    sayElapsed: 'Day {n} since the request arrived',
    sayLeft: '{n} days left to respond',
    sayLeftSoft: 'Extended period. {n} days left before the 90-day maximum',
    sayOver: '{n} days past the 90-day maximum',
  },

  'pci-dss': {
    cfg: {
      span: 10,
      limit: 3,
      unit: 'd',
      minorEvery: 0.25,
      midEvery: 0.5,
      majorEvery: 1,
      caution: [3, 6],
      placard: 'VISA  WTDIC  A.1.1',
      section: 'sector',
    },
    procedure: 'suspected-breach',
    title: 'The 3-day report to Visa',
    label: 'Card data compromise clock, 0 to 10 days. Visa requires a report within 3 calendar days.',
    caption:
      'The clock starts on evidence that raises a reasonable suspicion, not on proof, and counts calendar days. The red radial is Visa’s 3-day reporting deadline; the amber arc is the 3 days after that notice in which the incident report is due. Your merchant agreement may be stricter.',
    step: 1,
    big: 2,
    rest: 1,
    elapsed: 'Day {n}',
    left: '{n} days to report',
    over: '{n} days late',
    at: 'report now',
    sayElapsed: 'Day {n} since reasonable suspicion',
    sayLeft: '{n} days left to report to Visa',
    sayOver: '{n} days past Visa’s 3-day deadline',
  },
  'eu-ai-act': {
    cfg: {
      span: 20,
      limit: 15,
      unit: 'd',
      minorEvery: 0.5,
      midEvery: 1,
      majorEvery: 5,
      caution: [2, 10],
      placard: 'AI ACT  ART. 73',
      section: 'sector',
    },
    procedure: 'ai-serious-incident',
    title: 'The 15-day incident report',
    label: 'Serious incident clock, 0 to 20 days. A provider of a high-risk system must report within 15 days of awareness.',
    caption:
      'For providers of high-risk systems; Annex III systems from 2 December 2027. The clock starts on awareness. The red radial is the 15-day limit; the amber arc runs from 2 days, the limit for a widespread infringement or critical infrastructure disruption, to 10 days, the limit after a death. A deployer has no such period: it tells the provider immediately.',
    step: 1,
    big: 5,
    rest: 4,
    elapsed: 'Day {n}',
    left: '{n} days to report',
    over: '{n} days late',
    at: 'report now',
    sayElapsed: 'Day {n} since awareness',
    sayLeft: '{n} days left to report the serious incident',
    sayOver: '{n} days past the 15-day limit',
  },
  dora: {
    cfg: {
      span: 36,
      limit: 24,
      unit: 'h',
      minorEvery: 1,
      midEvery: 3,
      majorEvery: 6,
      placard: 'REG. 2025/301  ART. 5',
      section: 'sector',
    },
    procedure: 'dora-incident-live',
    title: 'Your customer’s 24-hour clock',
    label: 'Major ICT incident clock, 0 to 36 hours. The financial entity must send its initial notification no later than 24 hours after becoming aware.',
    caption:
      'This clock binds your customer, not you, and starts when it becomes aware of the incident. The red radial is the latest its initial notification can go: 24 hours, or 4 hours after it classifies the incident as major if that comes first. If it classifies the incident after those 24 hours, it has 4 hours from then. Your contract sets your own, earlier deadline.',
    step: 1,
    big: 6,
    rest: 6,
    elapsed: 'T+{n} h',
    left: '{n} h to notify',
    over: '{n} h late',
    at: 'notify now',
    sayElapsed: '{n} hours since the customer became aware',
    sayLeft: '{n} hours left for the customer’s initial notification',
    sayOver: '{n} hours past the 24-hour limit',
  },
  fedramp: {
    cfg: {
      span: 8,
      limit: 1,
      unit: 'h',
      minorEvery: 0.25,
      midEvery: 0.5,
      majorEvery: 1,
      caution: [1, 6],
      placard: 'FEDRAMP  IEC-CSO-IIR',
      section: 'attest',
    },
    procedure: 'fr-incident',
    title: 'The first-hour report',
    label: 'Incident report clock, 0 to 8 hours. At Class C an unrated reportable incident must be reported within 1 hour.',
    caption:
      'An unrated reportable incident counts as PAIN-5. The red radial is the 1 hour Class C allows, the class most agency deals need; the amber arc runs to the 6 hours of Class B. Class D allows 15 minutes.',
    step: 1,
    big: 2,
    rest: 0,
    elapsed: 'T+{n} h',
    left: '{n} h to report',
    over: '{n} h late',
    at: 'report now',
    sayElapsed: '{n} hours since the incident was identified',
    sayLeft: '{n} hours left to report at Class C',
    sayOver: '{n} hours past the Class C limit',
  },
};
