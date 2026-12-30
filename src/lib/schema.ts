import { SITE, abs } from '@/lib/site';

/**
 * JSON-LD parts every page shares. The publisher and the site are described
 * once, in the graph BaseLayout prints, and referenced by @id everywhere else.
 * Blog posts bring their own graph from outside and use the same two ids.
 */
export type Ld = Record<string, unknown>;

const ORG = `${SITE.url}/#organization`;
const WEBSITE = `${SITE.url}/#website`;

export const orgRef = { '@id': ORG } as const;
export const siteRef = { '@id': WEBSITE } as const;

export const siteGraph: Ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG,
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      logo: { '@type': 'ImageObject', url: abs('/icon-512.png'), width: 512, height: 512 },
      email: SITE.corrections,
      sameAs: [SITE.repo],
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE,
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      inLanguage: 'en',
      publisher: orgRef,
    },
  ],
};

/** The path to a page, without the index, which is always first. */
export function breadcrumbs(...trail: [name: string, path: string][]): Ld {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Index', '/'] as [string, string], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: path === '/' ? SITE.url : abs(path),
    })),
  };
}

/** A reference article written for this site. `extra` adds or replaces properties. */
export function article(a: { headline: string; description: string; path: string; image?: string }, extra: Ld = {}): Ld {
  const url = abs(a.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: a.headline,
    description: a.description,
    url,
    image: abs(a.image ?? `/og${a.path}.png`),
    inLanguage: 'en',
    isAccessibleForFree: true,
    author: orgRef,
    publisher: orgRef,
    isPartOf: siteRef,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    ...extra,
  };
}

/** A page that is a list or a tool instead of an article. */
export function webPage(type: string, p: { name: string; description: string; path: string }, extra: Ld = {}): Ld {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name: p.name,
    description: p.description,
    url: abs(p.path),
    inLanguage: 'en',
    isPartOf: siteRef,
    publisher: orgRef,
    ...extra,
  };
}

/** Questions a page answers in its own text, as plain text. */
export function faqPage(faq: { q: string; a: string }[]): Ld {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') },
    })),
  };
}
