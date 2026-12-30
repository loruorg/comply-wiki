/**
 * Checks the built site in dist/: one h1 per page, a correct canonical,
 * unique titles and descriptions, an OG image that exists at 1200 x 630,
 * valid JSON-LD, no broken internal links or anchors, no inline styles, no
 * em dashes in the text, a Markdown copy of each page that is short enough to
 * read at once, key facts that are the same everywhere, and a sitemap that lists
 * every page but the noindex ones. Exits 1 on any failure. Blog text only warns: posts come from outside.
 *
 *   npm run build && node scripts/check-dist.mjs
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const SITE = 'https://comply.wiki';
const fail = [];
const warn = [];

const files = [];
const walk = (d) => {
  for (const f of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, f.name);
    if (f.isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(DIST);

const html = files.filter((f) => f.endsWith('.html'));
const routeOf = (file) => {
  const r = '/' + relative(DIST, file).replaceAll('\\', '/').replace(/\.html$/, '');
  return r === '/index' ? '/' : r;
};
const pages = new Map(html.map((f) => [routeOf(f), readFileSync(f, 'utf8')]));

function resolveTarget(path) {
  const clean = path.split('#')[0].split('?')[0];
  if (clean === '/' || clean === '') return '/';
  // The Worker answers the MCP server's address (src/worker/mcp.ts).
  if (clean === '/mcp') return clean;
  if (pages.has(clean)) return clean;
  if (existsSync(join(DIST, clean)) && statSync(join(DIST, clean)).isFile()) return clean;
  return null;
}

function pngSize(file) {
  const b = readFileSync(file);
  if (b.readUInt32BE(0) !== 0x89504e47) return null;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

const titles = new Map();
const descs = new Map();
const ids = new Map();
for (const [route, src] of pages) {
  ids.set(route, new Set([...src.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

/* Blog posts are written outside this repo: their text, here and on the blog
   index, is reported, not failed. */
const isPost = (route) => /^\/blog\/(?!page\/)[^/]+$/.test(route);
const isBlog = (route) => /^\/blog(\/|$)/.test(route);
const noindex = (src) => /<meta name="robots" content="noindex/.test(src);

for (const [route, src] of pages) {
  const is404 = route === '/404';
  const prose = isBlog(route) ? warn : fail;
  const h1 = (src.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fail.push(`${route}: ${h1} h1 elements`);

  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(src)?.[1];
  const want = route === '/' ? `${SITE}/` : `${SITE}${route}`;
  if (canonical !== want) fail.push(`${route}: canonical ${canonical} (want ${want})`);

  const title = /<title>([^<]*)<\/title>/.exec(src)?.[1];
  const desc = /<meta name="description" content="([^"]*)"/.exec(src)?.[1];
  if (!title) fail.push(`${route}: no title`);
  if (!desc) fail.push(`${route}: no description`);
  if (title && title.length > 70) warn.push(`${route}: title ${title.length} chars`);
  if (desc && (desc.length < 70 || desc.length > 170)) warn.push(`${route}: description ${desc.length} chars`);
  if (!is404) {
    if (titles.has(title)) prose.push(`${route}: title duplicates ${titles.get(title)}`);
    if (descs.has(desc)) prose.push(`${route}: description duplicates ${descs.get(desc)}`);
    titles.set(title, route);
    descs.set(desc, route);
  }

  // A post may share its own picture, of any size and on any host.
  const og = /<meta property="og:image" content="([^"]+)"/.exec(src)?.[1];
  const card = og?.startsWith(`${SITE}/og/`);
  if (!og || (!og.startsWith(SITE) && !isPost(route))) fail.push(`${route}: og:image ${og}`);
  else if (og.startsWith(SITE)) {
    const file = join(DIST, og.slice(SITE.length));
    if (!existsSync(file)) prose.push(`${route}: og:image missing ${og}`);
    else if (card || !isPost(route)) {
      const size = pngSize(file);
      if (!size || size[0] !== 1200 || size[1] !== 630) fail.push(`${route}: og:image size ${size}`);
    }
  }
  for (const tag of ['og:title', 'og:description', 'og:url']) if (!src.includes(`property="${tag}"`)) fail.push(`${route}: no ${tag}`);
  if (!src.includes('name="twitter:card" content="summary_large_image"')) fail.push(`${route}: no twitter card`);

  for (const m of src.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      prose.push(`${route}: bad JSON-LD ${e.message}`);
    }
  }

  if (/\sstyle="/.test(src)) prose.push(`${route}: inline style attribute`);
  if (/<style[\s>]/.test(src)) prose.push(`${route}: inline <style>`);

  const text = src.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  if (text.includes('—')) prose.push(`${route}: em dash in text`);

  for (const m of src.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^\/[^?#]*\?/.test(href)) prose.push(`${route}: a link with a query string is one more page to crawl, ${href}`);
    if (/^(https?:|mailto:|tel:|webcal:)/.test(href)) continue;
    if (href.startsWith('#')) {
      if (href.length > 1 && !ids.get(route).has(decodeURIComponent(href.slice(1)))) fail.push(`${route}: missing anchor ${href}`);
      continue;
    }
    if (!href.startsWith('/')) {
      warn.push(`${route}: relative href ${href}`);
      continue;
    }
    const target = resolveTarget(href);
    if (!target) prose.push(`${route}: broken link ${href}`);
    else if (href.includes('#') && pages.has(target)) {
      const anchor = decodeURIComponent(href.split('#')[1]);
      // "#f=soc-2,gdpr" is a choice on the page (src/lib/address.ts), not an anchor.
      if (anchor && !/^\w+=/.test(anchor) && !ids.get(target).has(anchor)) prose.push(`${route}: missing anchor ${href}`);
    }
  }
}

for (const need of ['robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', 'llms.txt', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', 'icon-192.png', 'icon-512.png', '_headers']) {
  if (!existsSync(join(DIST, need))) fail.push(`missing ${need}`);
}
const sitemap = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
for (const [route, src] of pages) {
  if (route === '/404') continue;
  const loc = route === '/' ? `${SITE}/` : `${SITE}${route}`;
  const listed = sitemap.includes(`<loc>${loc}</loc>`);
  if (noindex(src) && listed) fail.push(`sitemap lists noindex ${loc}`);
  if (!noindex(src) && !listed) fail.push(`sitemap missing ${loc}`);
}

/* Agents read a page as Markdown, and many read no more than this at once. */
const COPY_LIMIT = 50_000;
const copyOf = (route) => (route === '/' ? '/index.md' : `${route}.md`);
for (const [route, src] of pages) {
  if (noindex(src)) continue;
  const name = copyOf(route);
  if (!existsSync(join(DIST, name))) {
    fail.push(`${route}: no Markdown copy ${name}`);
    continue;
  }
  const prose = isBlog(route) ? warn : fail;
  const text = readFileSync(join(DIST, name), 'utf8');
  if (Buffer.byteLength(text) > COPY_LIMIT) fail.push(`${name}: ${Buffer.byteLength(text)} bytes (at most ${COPY_LIMIT})`);
  if (!text.startsWith('# ')) fail.push(`${name}: does not start with the title`);
  if (/<\/?[a-z][^>]*>/.test(text)) prose.push(`${name}: HTML in the text`);
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (!m[1].startsWith('http') && !m[1].startsWith('mailto:')) prose.push(`${name}: relative link ${m[1]}`);
    else if (m[1].startsWith(SITE) && !resolveTarget(m[1].slice(SITE.length))) prose.push(`${name}: broken link ${m[1]}`);
  }
}

const LLMS_LIMIT = 15_000;
const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
if (Buffer.byteLength(llms) > LLMS_LIMIT) fail.push(`llms.txt: ${Buffer.byteLength(llms)} bytes (at most ${LLMS_LIMIT})`);
for (const [url] of llms.matchAll(/https:\/\/comply\.wiki[^\s)`]*/g)) {
  if (!resolveTarget(url.slice(SITE.length).replace(/\.$/, ''))) fail.push(`llms.txt: broken link ${url}`);
}

const factsOf = (text) => /^## Key facts\n\n((?:- .*\n?)+)/m.exec(text)?.[1].trim();
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
if (!factsOf(llms)) fail.push('llms.txt: no key facts');
else if (factsOf(readme) !== factsOf(llms)) fail.push(`README.md: the key facts differ from src/data/facts.ts. Write these:\n${factsOf(llms)}`);

console.log(`pages: ${pages.size}, files: ${files.length}`);
if (warn.length) console.log(`warnings:\n  ${warn.join('\n  ')}`);
if (fail.length) {
  console.log(`FAIL (${fail.length}):\n  ${fail.join('\n  ')}`);
  process.exit(1);
}
console.log('dist check passed');
