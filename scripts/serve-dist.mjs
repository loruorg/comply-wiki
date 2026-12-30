/**
 * Serves dist/ through the Worker (src/worker), with files in place of its
 * assets binding: the headers from dist/_headers, /path served from path.html,
 * a trailing slash dropped with a redirect, and 404.html for anything missing.
 * For local checks of the Content Security Policy, caching, Markdown copies and
 * 404s only; it is not used in production.
 *
 *   node scripts/serve-dist.mjs [port]
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../src/worker/index.ts';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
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

/** The answer of the static files, as the assets binding gives it. */
function asset(url) {
  const path = decodeURIComponent(url.pathname);
  if (path.length > 1 && path.endsWith('/')) return new Response(null, { status: 307, headers: { Location: path.slice(0, -1) + url.search } });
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
  return new Response(readFileSync(file), { status, headers });
}

const env = { ASSETS: { fetch: async (request) => asset(new URL(request.url)) } };
createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const request = new Request(new URL(req.url, `http://127.0.0.1:${PORT}`), {
    method: req.method,
    headers: req.headers,
    ...(chunks.length ? { body: Buffer.concat(chunks) } : {}),
  });
  const response = await worker.fetch(request, env, { waitUntil() {} });
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(req.method === 'HEAD' ? undefined : Buffer.from(await response.arrayBuffer()));
}).listen(PORT, '127.0.0.1', () => console.log(`dist on http://127.0.0.1:${PORT}`));
