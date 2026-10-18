/**
 * Checks the built site in dist/: one h1 per page, a correct canonical,
 * unique titles and descriptions, an OG image that exists at 1200 x 630,
 * valid JSON-LD, no broken internal links or anchors, no inline styles, and
 * no em dashes in the text. Exits 1 on any failure.
 *
 *   npm run build && node scripts/check-dist.mjs
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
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
  const r = '/' + relative(DIST, file).replace(/\.html$/, '');
  return r === '/index' ? '/' : r;
};
const pages = new Map(html.map((f) => [routeOf(f), readFileSync(f, 'utf8')]));

function resolveTarget(path) {
  const clean = path.split('#')[0].split('?')[0];
  if (clean === '/' || clean === '') return '/';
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

for (const [route, src] of pages) {
  const is404 = route === '/404';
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
    if (titles.has(title)) fail.push(`${route}: title duplicates ${titles.get(title)}`);
    if (descs.has(desc)) fail.push(`${route}: description duplicates ${descs.get(desc)}`);
    titles.set(title, route);
    descs.set(desc, route);
  }

  const og = /<meta property="og:image" content="([^"]+)"/.exec(src)?.[1];
  if (!og || !og.startsWith(SITE)) fail.push(`${route}: og:image ${og}`);
  else {
    const file = join(DIST, og.slice(SITE.length));
    if (!existsSync(file)) fail.push(`${route}: og:image missing ${og}`);
    else {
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
      fail.push(`${route}: bad JSON-LD ${e.message}`);
    }
  }

  if (/\sstyle="/.test(src)) fail.push(`${route}: inline style attribute`);
  if (/<style[\s>]/.test(src)) fail.push(`${route}: inline <style>`);

  const text = src.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  if (text.includes('—')) fail.push(`${route}: em dash in text`);

  for (const m of src.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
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
    if (!target) fail.push(`${route}: broken link ${href}`);
    else if (href.includes('#') && pages.has(target)) {
      const anchor = decodeURIComponent(href.split('#')[1]);
      if (anchor && !ids.get(target).has(anchor)) fail.push(`${route}: missing anchor ${href}`);
    }
  }
}

for (const need of ['robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', 'llms.txt', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', 'icon-192.png', 'icon-512.png', '_headers']) {
  if (!existsSync(join(DIST, need))) fail.push(`missing ${need}`);
}
const sitemap = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
for (const route of pages.keys()) {
  if (route === '/404') continue;
  const loc = route === '/' ? `${SITE}/` : `${SITE}${route}`;
  if (!sitemap.includes(`<loc>${loc}</loc>`)) fail.push(`sitemap missing ${loc}`);
}

console.log(`pages: ${pages.size}, files: ${files.length}`);
if (warn.length) console.log(`warnings:\n  ${warn.join('\n  ')}`);
if (fail.length) {
  console.log(`FAIL (${fail.length}):\n  ${fail.join('\n  ')}`);
  process.exit(1);
}
console.log('dist check passed');
