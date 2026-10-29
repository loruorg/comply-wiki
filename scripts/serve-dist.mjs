/**
 * Serves dist/ the way the Worker and its assets binding will: the headers
 * from dist/_headers, /path served from path.html, a trailing slash dropped
 * with a redirect, and 404.html for anything missing. For local checks of the
 * Content Security Policy and caching only; it is not used in production.
 *
 *   node scripts/serve-dist.mjs [port]
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const PORT = Number(process.argv[2] ?? 46102);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const rules = [];
let current = null;
for (const raw of readFileSync(join(DIST, '_headers'), 'utf8').split('\n')) {
  if (!raw.trim() || raw.startsWith('#')) continue;
  if (!raw.startsWith(' ')) {
    current = { pattern: raw.trim(), headers: {}, detach: [] };
    rules.push(current);
  } else if (current && raw.trim().startsWith('!')) {
    current.detach.push(raw.trim().slice(1).trim());
  } else if (current) {
    const i = raw.indexOf(':');
    current.headers[raw.slice(0, i).trim()] = raw.slice(i + 1).trim();
  }
}
const match = (p, path) => (p.endsWith('*') ? path.startsWith(p.slice(0, -1)) : p === path);

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let path = decodeURIComponent(url.pathname);
  if (path.length > 1 && path.endsWith('/')) {
    res.writeHead(307, { Location: path.slice(0, -1) + url.search });
    return res.end();
  }
  let file = join(DIST, path);
  let status = 200;
  if (path === '/') file = join(DIST, 'index.html');
  else if (!extname(path) && existsSync(`${file}.html`)) file = `${file}.html`;
  if (!existsSync(file) || statSync(file).isDirectory()) {
    file = join(DIST, '404.html');
    status = 404;
  }
  const headers = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' };
  for (const r of rules) {
    if (!match(r.pattern, path)) continue;
    for (const k of r.detach) delete headers[k];
    Object.assign(headers, r.headers);
  }
  res.writeHead(status, headers);
  res.end(readFileSync(file));
}).listen(PORT, '127.0.0.1', () => console.log(`dist on http://127.0.0.1:${PORT}`));
