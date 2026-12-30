/**
 * Tells Bing and the other IndexNow search engines which pages a deploy added
 * or changed: the URLs of dist/ that the live sitemap did not have, or had with
 * an older date. Blog posts are left out, because the service that writes them sends them.
 *
 *   node scripts/indexnow.mjs --save FILE     # before the deploy: keeps the live sitemap
 *   node scripts/indexnow.mjs --send FILE     # after the deploy
 *   node scripts/indexnow.mjs --send FILE --dry-run
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://comply.wiki';
const DIST = new URL('../dist/', import.meta.url).pathname;
/** Public by design: public/<key>.txt proves that the sender owns the site. */
const KEY = 'ccf016a95da8ee4ef609708afdc78c23';

const [mode, file] = process.argv.slice(2);
const dryRun = process.argv.includes('--dry-run');

const entries = (xml) =>
  [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)]
    .map(([, url, day]) => [url, day ?? ''])
    .filter(([url]) => !new URL(url).pathname.startsWith('/blog/'));

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

async function save() {
  const maps = [...(await get(`${SITE}/sitemap-index.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  const live = (await Promise.all(maps.map(get))).flatMap(entries);
  writeFileSync(file, JSON.stringify(Object.fromEntries(live)));
  console.log(`indexnow: ${live.length} live URLs saved`);
}

async function send() {
  const before = JSON.parse(readFileSync(file, 'utf8'));
  const built = readdirSync(DIST)
    .filter((name) => /^sitemap-\d+\.xml$/.test(name))
    .flatMap((name) => entries(readFileSync(join(DIST, name), 'utf8')));
  const urls = built.filter(([url, day]) => !Object.hasOwn(before, url) || day > before[url]).map(([url]) => url);
  console.log(`indexnow: ${urls.length} new or changed of ${built.length} URLs`);
  for (const url of urls.slice(0, 50)) console.log(`  ${url}`);
  if (dryRun || urls.length === 0) return;
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
  });
  if (!res.ok) throw new Error(`IndexNow refused ${urls.length} URLs: HTTP ${res.status} ${await res.text()}`);
  console.log(`indexnow: sent ${urls.length}, HTTP ${res.status}`);
}

if (mode === '--save' && file) await save();
else if (mode === '--send' && file) await send();
else {
  console.error('Use --save FILE before the deploy and --send FILE after it.');
  process.exit(2);
}
