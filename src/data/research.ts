import { CONTROLS } from './crosswalk';
import { frameworks } from './frameworks';

export const OVERLAP = {
  path: '/research/shared-controls',
  file: '/research/shared-controls.csv',
  name: 'How much compliance frameworks overlap',
  title: 'How much do compliance frameworks overlap? The data',
  description: `We mapped ${CONTROLS.length} controls to the clauses of ${frameworks.length} frameworks. What SOC 2 already covers, which controls count most, and what each next framework adds. Data as CSV.`,
  /** Date of the last change, YYYY-MM-DD. Feeds the sitemap only. */
  updated: '2026-12-30',
};
