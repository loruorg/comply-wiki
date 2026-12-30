import { COMPARISONS, comparisonPath } from './comparisons';
import { GLOSSARY } from './glossary';
import { OVERLAP } from './research';
import { SITUATIONS, SITUATIONS_HUB, situationPath } from './situations';
import { TEMPLATES, TEMPLATES_HUB, templatePath } from './templates';
import { TOOLS_HUB, TOOL_PAGES } from './tools';
import { ALTERNATIVES } from './vendors';

/**
 * Every page that is neither a framework page nor a post, in one list, by
 * group. The footer, llms.txt and the share cards read it, so a page added to
 * its own data file is linked and described everywhere.
 */
export interface Guide {
  path: string;
  /** The page's h1. */
  name: string;
  /** The meta description, which says what the reader gets. */
  description: string;
}

export interface GuideGroup {
  id: string;
  label: string;
  /** The page that lists the group. */
  hub: Guide;
  pages: Guide[];
}

export const GUIDE_GROUPS: GuideGroup[] = [
  {
    id: 'compare',
    label: 'Comparisons',
    hub: { path: '/compare', name: 'Compare all frameworks', description: 'The same facts for every framework, side by side.' },
    pages: COMPARISONS.map((c) => ({ path: comparisonPath(c), name: c.h1, description: c.seo.description })),
  },
  {
    id: 'situations',
    label: 'Situations',
    hub: SITUATIONS_HUB,
    pages: SITUATIONS.map((s) => ({ path: situationPath(s), name: s.h1, description: s.seo.description })),
  },
  { id: 'tools', label: 'Free tools', hub: TOOLS_HUB, pages: TOOL_PAGES },
  {
    id: 'templates',
    label: 'Templates',
    hub: TEMPLATES_HUB,
    pages: TEMPLATES.map((t) => ({ path: templatePath(t), name: t.h1, description: t.seo.description })),
  },
];

/** Reference pages that stand alone. */
export const REFERENCE: Guide[] = [GLOSSARY, OVERLAP, ALTERNATIVES];

/** Every page of these groups, hubs included, without /compare, which has its own share card. */
export const GUIDES: Guide[] = [
  ...GUIDE_GROUPS.flatMap((g) => (g.hub.path === '/compare' ? g.pages : [g.hub, ...g.pages])),
  ...REFERENCE,
];
