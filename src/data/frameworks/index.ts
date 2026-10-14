import type { Framework, SectionKey } from '../types';
import { SECTION_ORDER } from '../types';
import { milestoneProblems, scheduleProblems } from '@/lib/schedule';
import { monthsRange, specValue } from '@/lib/ranges';

/**
 * The registry. Adding a framework is one import and one array entry; the
 * index, the section pages, the comparison table, the sitemap, and the OG
 * images all derive from here.
 */
const modules = import.meta.glob<{ default: Framework }>('./*.ts', { eager: true });

/**
 * Filing order inside a tab: the frameworks buyers ask for most come first, so
 * the one a reader is most likely looking for is at the front of its drawer.
 * Anything not listed files alphabetically after these.
 */
const FILING = ['soc-2', 'iso-27001', 'iso-27701', 'hitrust', 'fedramp', 'gdpr', 'ccpa', 'hipaa', 'pci-dss', 'eu-ai-act', 'dora', 'nist-csf'];
const rank = (slug: string) => {
  const i = FILING.indexOf(slug);
  return i === -1 ? FILING.length : i;
};

export const frameworks: Framework[] = Object.entries(modules)
  .filter(([path]) => !path.endsWith('/index.ts'))
  .map(([, mod]) => mod.default)
  .sort((a, b) => {
    const bySection = SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section);
    if (bySection !== 0) return bySection;
    return rank(a.slug) - rank(b.slug) || a.designation.localeCompare(b.designation);
  });

// A figure drawn from bad data is worse than none: fail the build instead.
for (const f of frameworks) {
  const ids = [...f.procedures, ...(f.nonNormal ?? [])].map((p) => p.id);
  const problems = [
    ...milestoneProblems(f.milestones),
    ...scheduleProblems(f.schedule.phases, monthsRange(specValue(f, 'timeToFirst')), ids),
  ];
  if (problems.length) throw new Error(`${f.slug}: ${problems.join('; ')}`);
}

/** Section code for page references, e.g. ATT for attestations. */
export const SECTION_CODE: Record<SectionKey, string> = {
  attest: 'ATT',
  privacy: 'PRV',
  sector: 'SEC',
  framework: 'FWK',
};

/** A framework's page code in the handbook: its tab and its place in the tab. */
export function codeOf(f: Framework): string {
  const n = frameworks.filter((x) => x.section === f.section).findIndex((x) => x.slug === f.slug) + 1;
  return `${SECTION_CODE[f.section]} ${n}`;
}

/** Most recent review date across a set of frameworks. */
export function latestReview(list: Framework[] = frameworks): string {
  return list.map((f) => f.reviewed).sort().at(-1) ?? '';
}

export const bySlug = new Map(frameworks.map((f) => [f.slug, f]));

export function inSection(key: SectionKey): Framework[] {
  return frameworks.filter((f) => f.section === key);
}
