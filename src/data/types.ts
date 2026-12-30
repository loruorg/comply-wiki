/**
 * One schema, every framework.
 *
 * The product's claim is that a reader who learns the shape of one page can
 * read any other page at speed and compare two frameworks directly. That claim
 * only holds if the shape is actually identical, so it is enforced here rather
 * than left to authoring discipline. Fields are required unless a framework
 * genuinely cannot have them (a voluntary framework has no penalty regime).
 */

/** Authored HTML. Inline markup only: <em>, <strong>, <a>, <code>, <abbr>. */
export type Html = string;

export type SectionKey = 'attest' | 'privacy' | 'sector' | 'framework';

export interface Section {
  key: SectionKey;
  /** Tab divider route. */
  slug: string;
  /** Tab label, set condensed and tracked. */
  label: string;
  /** One line on what unites the frameworks filed under this tab. */
  gloss: string;
  /** Divider-page heading and intro. */
  title: string;
  /** The <title>: the names people search for, 60 characters at most. */
  seoTitle: string;
  blurb: string;
  /**
   * Authored, not sliced. Deriving this from blurb.slice(0, 150) cut three of
   * the four mid-word, and this is the string search engines render.
   */
  metaDescription: string;
}

export const SECTIONS: Record<SectionKey, Section> = {
  attest: {
    key: 'attest',
    slug: '/attestations',
    label: 'Attestations',
    gloss: 'You hire an outside firm to examine you, then hand the report to a buyer.',
    title: 'Attestations and certifications',
    seoTitle: 'Security certifications for SaaS: SOC 2, ISO 27001, more',
    blurb:
      'No law requires these, but customers do. You pay an accredited firm to examine your controls, and it issues a report or certificate you send to procurement teams.',
    metaDescription:
      'SOC 2, ISO 27001, ISO 27701, HITRUST and FedRAMP: what each examination costs, how long it takes, and which one your buyers recognise.',
  },
  privacy: {
    key: 'privacy',
    slug: '/privacy-law',
    label: 'Privacy law',
    gloss: 'Binds you by statute whether or not a customer ever asks.',
    title: 'Privacy law',
    seoTitle: 'Privacy law for SaaS companies: GDPR and CCPA',
    blurb:
      'These bind you as soon as you meet their test. There is no report to buy and no certificate to hold, and a regulator can act whether or not a customer ever asked.',
    metaDescription:
      'GDPR and CCPA for SaaS companies: whether they bind you, the complete checklists, current thresholds and penalties, and what regulators enforce.',
  },
  sector: {
    key: 'sector',
    slug: '/sector-regimes',
    label: 'Sector regimes',
    gloss: 'Binds you because of the data you touch or the industry you sell into.',
    title: 'Sector regimes',
    seoTitle: 'HIPAA, PCI DSS, EU AI Act and DORA for SaaS companies',
    blurb:
      'The data you handle or the customers you sell to trigger these. A SaaS company can go years without one, then sign a single deal that brings it into scope.',
    metaDescription:
      'HIPAA, PCI DSS, the EU AI Act and DORA: the regimes a single deal can pull you into, what each one triggers on, and the full checklist for each.',
  },
  framework: {
    key: 'framework',
    slug: '/frameworks',
    label: 'Frameworks',
    gloss: 'Nobody makes you adopt these. They organise the work the others demand.',
    title: 'Voluntary frameworks',
    seoTitle: 'Voluntary security frameworks for SaaS: NIST CSF 2.0',
    blurb:
      'No auditor or regulator makes you use these. They give the work a structure, and let you map one set of controls onto every regime that demands them.',
    metaDescription:
      'NIST CSF 2.0 for SaaS companies: what it is, why it is not certifiable, and how to use it to map one control set across SOC 2, ISO 27001 and HIPAA.',
  },
};

export const SECTION_ORDER: SectionKey[] = ['attest', 'privacy', 'sector', 'framework'];

/**
 * The comparison row set. Labels are fixed across all twelve frameworks so the
 * head-matter table reads as one instrument and any two pages line up.
 */
export type SpecKey =
  | 'instrument'
  | 'binds'
  | 'issuer'
  | 'certifiable'
  | 'renewal'
  | 'timeToFirst'
  | 'externalCost'
  | 'internalEffort'
  | 'exposure';

export const SPEC_LABELS: Record<SpecKey, string> = {
  instrument: 'What it is',
  binds: 'What makes it binding',
  issuer: 'Who issues it',
  certifiable: 'Can you be certified',
  renewal: 'Renewal cycle',
  timeToFirst: 'Time to first result',
  externalCost: 'External cost, year one',
  internalEffort: 'Internal effort, year one',
  exposure: 'Exposure if you ignore it',
};

export interface SpecRow {
  key: SpecKey;
  /** Short enough to sit in the response column of a dot-leader row. */
  value: string;
  /** Optional qualifier, set small beneath. Use for the honest caveat. */
  note?: string;
}

export type Severity = 'warning' | 'caution' | 'note';

export interface Callout {
  kind: Severity;
  /** Omit for NOTE where the body is self-explanatory. */
  title?: string;
  body: Html;
}

export interface ChecklistItem {
  /** Stable across content edits: it keys the reader's saved progress. */
  id: string;
  /** The challenge. A noun phrase naming the thing that must exist. */
  item: string;
  /** The response. The state that thing must be in, set in mono caps. */
  response: string;
  /** What this actually means and how to satisfy it. */
  detail?: Html;
  /** Primary-source pointer, e.g. "Art. 30" or "164.312(a)(2)(iv)". */
  cite?: string;
  /** Raises the row into the severity ladder. Use sparingly or it stops working. */
  severity?: Severity;
}

export interface Procedure {
  id: string;
  title: string;
  intro?: Html;
  items: ChecklistItem[];
  callouts?: Callout[];
}

export interface Source {
  label: string;
  url: string;
  /** Primary sources are marked; secondary ones carry no badge. */
  primary: boolean;
}

/** A dated event in the framework's own life: in force, revised, due, retired. */
export interface Milestone {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** What happens on that date. Under 60 characters. */
  label: string;
  /** Proposed or announced, not yet fixed in law or a published standard. */
  tentative?: boolean;
}

/** One stretch of the road to the first result. */
export interface Phase {
  /** Short noun phrase: "Readiness", "Observation window". */
  label: string;
  /** Duration in weeks, low and high, for about twenty people near zero. */
  weeks: [number, number];
  /** Runs alongside the phase before it instead of after it. */
  alongside?: boolean;
  /** Id of the checklist procedure this phase works through. */
  procedure?: string;
}

export interface CostLine {
  label: string;
  value: string;
  note?: string;
}

export interface Framework {
  slug: string;
  section: SectionKey;

  /** Set monumental on the card: "SOC 2", "GDPR". */
  designation: string;
  /** Expanded once, beneath: "System and Organization Controls 2". */
  fullName: string;
  /** Alternate names people search for. Feeds keywords and the index filter. */
  aka?: string[];

  /**
   * The condition statement. One sentence, second person, stating exactly when
   * this checklist is the reader's. The single most important string on the
   * page and the first thing above the fold.
   */
  condition: string;
  /** The mirror: when it is safe to close the tab. */
  notFor?: string;

  spec: SpecRow[];

  /** What it is, in plain language. Prose, not bullets. */
  whatItIs: Html[];

  /**
   * Three to seven dates that fix where the framework stands today, oldest
   * first. Drawn as a timeline with a today marker at the end of section 1.
   */
  milestones: Milestone[];

  /**
   * How the time to first result breaks down. Drawn at the head of the
   * checklist; the build fails if the totals disagree with spec timeToFirst.
   */
  schedule: {
    /** What the clock runs to: "Type 2 report in hand". */
    goal: string;
    phases: Phase[];
  };

  /** The applicability test in full, for the reader the condition did not settle. */
  applicability: {
    body: Html[];
    /** Concrete triggers. A genuine list, so it is set as one. */
    triggers?: string[];
    exemptions?: string[];
    callouts?: Callout[];
  };

  /**
   * Memory items. The handful a QRH boxes because you act on them before you
   * open the book. Three to six, never more.
   */
  memoryItems: string[];

  /** Normal procedures: the standing work. */
  procedures: Procedure[];

  /** Non-normal procedures: what you do when something has gone wrong. */
  nonNormal?: Procedure[];

  cost: {
    body: Html[];
    lines: CostLine[];
  };

  /** What assessors, regulators, and auditors actually flag. */
  commonFailures: { title: string; body: Html }[];

  sources: Source[];

  /** ISO date of the last check against sources. Feeds the sitemap only; no page shows it. */
  reviewed: string;

  seo: {
    /** Under 60 characters where possible. */
    title: string;
    /** 150 to 160 characters, written for a human reading a result page. */
    description: string;
  };
}

export function itemCount(f: Framework): number {
  const normal = f.procedures.reduce((n, p) => n + p.items.length, 0);
  const abnormal = (f.nonNormal ?? []).reduce((n, p) => n + p.items.length, 0);
  return normal + abnormal;
}
