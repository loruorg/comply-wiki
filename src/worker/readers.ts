/**
 * What a reader gets that a static file cannot give: the Markdown copy for a client that asks for
 * Markdown, and for an address without a page a redirect to the page that it means, or status 404
 * with the closest pages.
 */
import type { Assets } from './index.ts';
import { copyPath, namedPath, similarPages, type Page, type PageIndex } from './similar.ts';


const SITE = 'https://comply.wiki';
const COPY = /\.mdx?$/;

/**
 * Addresses that people and agents try, and the page that they mean. Only an address without a page
 * gets here. An address with the words of one real page needs no row (similar.ts finds it).
 */
const REDIRECTS = new Map<string, string>(
  (
    [
      ['/', ['/home', '/checklists', '/checklist', '/standards', '/finder', '/scope', '/scope-finder', '/start', '/getting-started', '/quickstart', '/quick-start']],
      ['/#key-facts', ['/price', '/prices', '/pricing', '/plans', '/free', '/billing', '/features']],
      ['/#questions', ['/faq', '/faqs', '/help', '/support', '/questions', '/login', '/signin', '/sign-in', '/signup', '/sign-up', '/register', '/account']],
      ['/compare', ['/comparison', '/comparisons', '/vs']],
      ['/crosswalk', ['/controls', '/shared-controls', '/mapping', '/mappings', '/matrix']],
      ['/deadlines', ['/dates', '/dates-ahead', '/timeline', '/calendar']],
      ['/deadlines.ics', ['/calendar.ics', '/dates.ics', '/deadlines.ical']],
      ['/about', ['/about-us', '/methodology', '/sources', '/team']],
      ['/about#corrections', ['/contact', '/contact-us', '/corrections']],
      ['/about#revisions', ['/changelog', '/changes', '/updates', '/releases', '/revisions']],
      ['/privacy', ['/privacy-policy', '/cookies', '/cookie-policy']],
      ['/terms', ['/terms-of-service', '/terms-of-use', '/tos', '/legal', '/disclaimer', '/license']],
      ['/blog', ['/articles', '/posts', '/news', '/resources', '/guides']],
      ['/blog/rss.xml', ['/rss', '/rss.xml', '/feed', '/feed.xml', '/atom.xml', '/blog/rss', '/blog/feed', '/blog/feed.xml']],
      ['/sitemap-index.xml', ['/sitemap.xml', '/sitemap_index.xml', '/sitemap.txt', '/sitemap']],
      // llms.txt says which of these exist.
      ['/llms.txt', ['/llm.txt', '/llms-full.txt', '/llms', '/ai.txt', '/agents', '/agents.md', '/skill.md', '/.well-known/llms.txt', '/docs/llms.txt', '/docs/api', '/cli', '/sdk']],
      ['/integrations', ['/docs', '/documentation', '/plugins', '/apps']],
      ['/integrations/mcp', ['/docs/mcp', '/mcp-server', '/connect']],
      ['/api/frameworks.json', ['/api', '/api/frameworks', '/frameworks.json']],
      ['/api/deadlines.json', ['/api/deadlines', '/deadlines.json']],
      ['/api/crosswalk.json', ['/api/crosswalk', '/crosswalk.json']],
    ] satisfies [string, string[]][]
  ).flatMap(([to, from]) => from.map((path): [string, string] => [path, to])),
);

/** True when the client names Markdown and does not prefer HTML, as coding agents do. */
export function wantsMarkdown(accept: string | null): boolean {
  const quality = (name: string): number => {
    const part = (accept ?? '').toLowerCase().split(',').find((value) => value.split(';')[0]!.trim() === name);
    return part ? Number(/;\s*q=([\d.]+)/.exec(part)?.[1] ?? 1) : 0;
  };
  return quality('text/markdown') > 0 && quality('text/markdown') >= quality('text/html');
}

function withHeaders(response: Response, headers: Record<string, string>): Response {
  const out = new Response(response.body, response);
  for (const [name, value] of Object.entries(headers)) out.headers.set(name, value);
  return out;
}

const asCopy = (response: Response, page: string): Response =>
  withHeaders(response, { 'content-type': 'text/markdown; charset=utf-8', link: `<${SITE}${page}>; rel="canonical"`, vary: 'Accept' });

let index: Promise<PageIndex | undefined> | undefined;
/** page-index.json of the build, read once. A failed read is not kept. */
function readIndex(assets: Assets): Promise<PageIndex | undefined> {
  index ??= assets
    .fetch(new Request(`${SITE}/page-index.json`))
    .then((response) => (response.ok ? (response.json() as Promise<PageIndex>) : undefined))
    .catch(() => undefined)
    .then((found) => {
      if (!found) index = undefined;
      return found;
    });
  return index;
}

/** Not for ever: a page with this address can come later. */
const redirect = (url: URL, to: string): Response =>
  new Response(null, { status: 301, headers: { location: new URL(to, url).href, 'cache-control': 'public, max-age=86400', vary: 'Accept' } });

/** The copy of the page that a redirect goes to, for an address that ends in .md. */
const copyOf = (path: string): string => {
  const page = path.replace(/[?#].*$/, '');
  return page.includes('.') ? path : copyPath(page);
};

/** The file of a framework in a format, for "/checklist/gdpr.csv" and "/soc-2.json" (src/lib/export.ts). */
const DATA_FILES: Record<string, (page: string) => string> = {
  json: (page) => `/api${page}.json`,
  csv: (page) => `${page}-checklist.csv`,
  xlsx: (page) => `${page}-checklist.xlsx`,
  ics: (page) => `${page}.ics`,
};

const escape = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Fills the hidden list of src/pages/404.astro. */
export const withSimilar = (html: string, pages: Page[]): string =>
  html
    .replace(/(<div[^>]*\sdata-similar)\s+hidden(?:="")?/, '$1')
    .replace(/<ul[^>]*\sdata-similar-list[^>]*>/, (list) => list + pages.map(({ path, title, line }) => `<li><a href="${escape(path)}">${escape(title)}</a><p>${escape(line)}</p></li>`).join(''));

const asMarkdown = (path: string, pages: Page[], unknown: string[]): string =>
  [
    '# Page not found',
    `There is no page at ${SITE}${path} (status 404).${unknown.length > 0 ? ` No page is about: ${unknown.join(', ')}.` : ''}`,
    ...(pages.length > 0 ? ['The closest pages:', pages.map((page) => `- [${page.title}](${SITE}${copyPath(page.path)}): ${page.line}`).join('\n')] : []),
    `The main pages are in ${SITE}/llms.txt. Add .md to the address of a page to get it as Markdown.`,
    '',
  ].join('\n\n');

const noData = (path: string): string =>
  `${JSON.stringify({
    error: 'not_found',
    message: `There is no file at ${SITE}${path}.`,
    files: ['frameworks', 'crosswalk', 'deadlines'].map((name) => `${SITE}/api/${name}.json`),
    mcp: `${SITE}/mcp`,
    help: `${SITE}/llms.txt`,
  })}\n`;

async function missingPage(request: Request, url: URL, file: Response, assets: Assets): Promise<Response> {
  let address: string;
  try {
    address = decodeURIComponent(url.pathname).toLowerCase().replace(/\/+$/, '');
  } catch {
    return file;
  }
  const markdown = COPY.test(address);
  const bare = address.replace(/\.(?:html?|mdx?)$/, '');
  const known = REDIRECTS.get(address) ?? REDIRECTS.get(bare);
  if (known) return redirect(url, markdown ? copyOf(known) : known);
  const accept = request.headers.get('accept') ?? '';
  const answer = (type: string, text: string): Response =>
    new Response(request.method === 'HEAD' ? null : text, {
      status: 404,
      headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', vary: 'Accept' },
    });
  // A missing picture or script has no similar page.
  if (/\.(?!(?:html?|mdx?|txt|php|json|csv|xlsx|ics|pdf)$)[a-z0-9]+$/.test(address)) {
    return accept.includes('text/html') ? file : answer('text/markdown', asMarkdown(url.pathname, [], []));
  }
  const pages = await readIndex(assets);
  if (!pages) return file;
  const named = namedPath(pages, bare);
  const api = address.startsWith('/api/');
  const kind = /\.(json|csv|xlsx|ics)$/.exec(address)?.[1] ?? (api ? 'json' : undefined);
  if (named && kind) {
    const data = DATA_FILES[kind]!(named);
    if ((await assets.fetch(new Request(new URL(data, url)))).ok) return redirect(url, data);
  }
  // A program that asks for JSON cannot read a page.
  if (api || kind === 'json') return answer('application/json', noData(url.pathname));
  if (named) return redirect(url, markdown || (named.includes('?') && !accept.includes('text/html')) ? copyOf(named) : named);
  const { pages: similar, unknown } = similarPages(pages, bare);
  if (markdown || !accept.includes('text/html') || wantsMarkdown(accept)) return answer('text/markdown', asMarkdown(url.pathname, similar, unknown));
  if (similar.length === 0 || request.method === 'HEAD') return file;
  const headers = new Headers(file.headers);
  headers.delete('etag');
  headers.delete('content-length');
  return new Response(withSimilar(await file.text(), similar), { status: 404, headers });
}

/** @param file the answer of the static files */
export async function forReader(request: Request, file: Response, assets: Assets): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return file;
  const url = new URL(request.url);
  if (file.status === 404) return missingPage(request, url, file, assets);
  if (!file.ok) return file;
  if (url.pathname.endsWith('.md')) return asCopy(file, url.pathname === '/index.md' ? '/' : url.pathname.slice(0, -'.md'.length));
  if (!file.headers.get('content-type')?.startsWith('text/html')) return file;
  if (wantsMarkdown(request.headers.get('accept'))) {
    const copy = await assets.fetch(new Request(new URL(copyPath(url.pathname), url), { method: request.method }));
    if (copy.ok) return asCopy(copy, url.pathname);
  }
  return withHeaders(file, { vary: 'Accept' });
}
