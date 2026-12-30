/**
 * Finds the page that a wrong address means. People and AI agents make up addresses from the name
 * of a framework or a subject ("/soc2", "/frameworks/gdpr-checklist"). The build makes the index
 * (scripts/markdown.mjs), so the Worker only looks words up.
 */

/** The Markdown copy of a page. */
export const copyPath = (page: string): string => (page === '/' ? '/index.md' : `${page}.md`);

export interface Page {
  path: string;
  title: string;
  /** One line that says what is on the page. */
  line: string;
}

export interface PageIndex {
  pages: Page[];
  /** The words of an address or a title, to the number of the one page that has them. */
  names: Record<string, number>;
  /** The weight of a word (rare words count more), the pages with it in the address, and those with it in the title. */
  words: Record<string, [weight: number, address: number[], title: number[]]>;
}

/** Words that say nothing about the subject. */
const FILLER = new Set(['a', 'an', 'the', 'and', 'or', 'for', 'of', 'in', 'to', 'your', 'my', 'what', 'is', 'are', 'how', 'vs', 'versus']);
/** Words that fit every framework page: "/gdpr-compliance-checklist" is /gdpr. */
const GENERIC = new Set(
  ['checklist', 'compliance', 'compliant', 'framework', 'guide', 'overview', 'requirements', 'certification', 'report', 'audit', 'standard', 'regulation', 'law', 'saas', 'startup', 'type', 'summary', 'explained', 'basics', 'intro'].map(singular),
);
/** Other names of the frameworks, after the generic words are gone. */
const ALSO: Record<string, string> = {
  soc: '/soc-2',
  '27001': '/iso-27001',
  isms: '/iso-27001',
  '27701': '/iso-27701',
  pims: '/iso-27701',
  'csf hitrust': '/hitrust',
  '20 fedramp x': '/fedramp',
  'eu gdpr': '/gdpr',
  'gdpr uk': '/gdpr',
  cpra: '/ccpa',
  'ccpa cpra': '/ccpa',
  baa: '/hipaa',
  pci: '/pci-dss',
  dss: '/pci-dss',
  'act ai': '/eu-ai-act',
  csf: '/nist-csf',
  nist: '/nist-csf',
  '0 2 csf nist': '/nist-csf',
  '2 csf nist': '/nist-csf',
  'cybersecurity nist': '/nist-csf',
};

/** One form for a word and its plural. */
function singular(word: string): string {
  return word.length > 3 && /[a-z]s$/.test(word) && !/(?:ss|us|is)$/.test(word) ? word.slice(0, -1) : word;
}

/** The words of an address or a title: "/Frameworks/SOC2.html" is framework, soc, 2. */
export function wordsOf(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/\.(?:html?|mdx?|txt|json|csv|xlsx|ics|pdf)$/, '')
    .replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$1$2 ')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(singular);
  const useful = words.filter((word) => !FILLER.has(word));
  return useful.length > 0 ? useful : words;
}

/** The same for each order of the words. */
const keyOf = (words: string[]): string => [...new Set(words)].sort().join(' ');
const lastPart = (path: string): string => path.slice(path.lastIndexOf('/') + 1);
const isPost = (page: Page): boolean => page.path.startsWith('/blog/');

export function pageIndex(pages: Page[]): PageIndex {
  const names: Record<string, number> = {};
  // The whole address wins over its last part, that over the title, and a page over a blog post.
  // Words that two pages of the same rank share name neither.
  const ranks: [(page: Page) => string, (page: Page) => boolean][] = [
    [(page) => page.title, isPost],
    [(page) => page.title, (page) => !isPost(page)],
    [(page) => lastPart(page.path), isPost],
    [(page) => lastPart(page.path), (page) => !isPost(page)],
    [(page) => page.path, () => true],
  ];
  for (const [nameOf, included] of ranks) {
    const found = new Map<string, number>();
    pages.forEach((page, i) => {
      const key = included(page) ? keyOf(wordsOf(nameOf(page))) : '';
      if (key) found.set(key, found.has(key) ? -1 : i);
    });
    for (const [key, i] of found) names[key] = i;
  }

  const places = new Map<string, { address: number[]; title: number[] }>();
  pages.forEach((page, i) => {
    const address = new Set(wordsOf(page.path));
    for (const word of new Set([...address, ...wordsOf(page.title)])) {
      const place = places.get(word) ?? { address: [], title: [] };
      places.set(word, place);
      place[address.has(word) ? 'address' : 'title'].push(i);
    }
  });
  const words: PageIndex['words'] = {};
  for (const [word, { address, title }] of places) {
    words[word] = [Math.round(100 * Math.log(1 + pages.length / (address.length + title.length))), address, title];
  }
  return { pages, names, words };
}

const has = (record: object, key: string): boolean => Object.hasOwn(record, key);

/** The path of the page that the words name, without a look at the generic ones. */
function subjectPath(index: PageIndex, words: string[]): string | undefined {
  const subject = keyOf(words.filter((word) => !GENERIC.has(word)));
  if (!subject) return undefined;
  if (has(ALSO, subject)) return ALSO[subject];
  const page = has(index.names, subject) ? index.pages[index.names[subject]!] : undefined;
  return page && !isPost(page) ? page.path : undefined;
}

/** The path of the one page that the address names in other words, or undefined. */
export function namedPath(index: PageIndex, address: string): string | undefined {
  for (const part of [address, lastPart(address)]) {
    const key = keyOf(wordsOf(part));
    const page = has(index.names, key) ? index.pages[index.names[key]!] : undefined;
    if (page) return page.path;
  }
  for (const part of [address, lastPart(address)]) {
    const path = subjectPath(index, wordsOf(part));
    if (path) return path;
  }
  // "/soc-2-vs-iso-27001" without a page of its own is a choice on the comparison.
  const pair = /^(.+)-(?:vs|versus|or|to)-(.+)$/.exec(lastPart(address).replace(/\.\w+$/, ''));
  const [a, b] = (pair?.slice(1) ?? []).map((side) => subjectPath(index, wordsOf(side)));
  return a && b && a !== b && [a, b].every((path) => path.lastIndexOf('/') === 0) ? `/compare?a=${a.slice(1)}&b=${b.slice(1)}` : undefined;
}

/** The changes from one word to the other: add, drop or replace a letter. Stops above `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...next) > max) return max + 1;
    row = next;
  }
  return row[b.length]!;
}

/** The word that pages use for a misspelled one. */
function spelled(words: PageIndex['words'], word: string): string | undefined {
  if (has(words, word)) return word;
  if (word.length < 4 || /\d/.test(word)) return undefined;
  let best: string | undefined;
  let least = word.length < 7 ? 2 : 3;
  for (const known of Object.keys(words)) {
    if (known[0] !== word[0] || known.length < 4) continue;
    const changes = distance(word, known, least - 1);
    if (changes < least) [best, least] = [known, changes];
  }
  return best;
}

/** The pages that share words with the address, the closest first, and the words that no page has. */
export function similarPages(index: PageIndex, address: string, limit = 10): { pages: Page[]; unknown: string[] } {
  const asked = new Set<string>();
  const unknown: string[] = [];
  for (const word of wordsOf(address.slice(0, 200)).slice(0, 12)) {
    const known = spelled(index.words, word);
    if (known) asked.add(known);
    else unknown.push(word);
  }
  // "/nis2" is not a question about SOC 2.
  if ([...asked].every((word) => /^\d\d?$/.test(word))) return { pages: [], unknown };
  const hits = new Map<number, number>();
  let total = 0;
  for (const word of asked) {
    const [weight, inAddress, inTitle] = index.words[word]!;
    total += weight;
    for (const i of inAddress) hits.set(i, (hits.get(i) ?? 0) + weight);
    for (const i of inTitle) hits.set(i, (hits.get(i) ?? 0) + weight * 0.7);
  }
  return {
    unknown,
    pages: [...hits]
      // A page that shares only a common word with a long address is no help.
      .filter(([, hit]) => hit >= total * 0.2)
      .sort(([a, x], [b, y]) => y - x || index.pages[a]!.path.length - index.pages[b]!.path.length)
      .slice(0, limit)
      .map(([i]) => index.pages[i]!),
  };
}
