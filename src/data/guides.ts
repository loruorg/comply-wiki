import { COMPARISONS, comparisonPath } from './comparisons';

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
];

export const GUIDES: Guide[] = GUIDE_GROUPS.flatMap((g) => g.pages);
