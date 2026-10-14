import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://comply.wiki';

/**
 * Real review dates for the sitemap, read from the framework files. A section
 * page is as current as its most recently reviewed framework; the index,
 * comparison and about pages as current as the newest of all.
 */
function reviewDates() {
  const dir = fileURLToPath(new URL('./src/data/frameworks/', import.meta.url));
  const pages = new Map();
  const bySection = new Map();
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.ts') || file === 'index.ts') continue;
    const src = readFileSync(join(dir, file), 'utf8');
    const slug = /\bslug:\s*'([^']+)'/.exec(src)?.[1];
    const section = /\bsection:\s*'([^']+)'/.exec(src)?.[1];
    const reviewed = /\breviewed:\s*'(\d{4}-\d{2}-\d{2})'/.exec(src)?.[1];
    if (!slug || !section || !reviewed) continue;
    pages.set(`/${slug}`, reviewed);
    if (!bySection.has(section) || bySection.get(section) < reviewed) bySection.set(section, reviewed);
  }
  const newest = [...pages.values()].sort().at(-1);
  const sectionPath = { attest: '/attestations', privacy: '/privacy-law', sector: '/sector-regimes', framework: '/frameworks' };
  for (const [k, v] of bySection) pages.set(sectionPath[k], v);
  for (const p of ['/', '/compare', '/about']) pages.set(p, newest);
  return pages;
}

/**
 * Response headers, written to the static asset server's _headers file. Each
 * header is set by exactly one matching rule, because the asset server joins repeated
 * values with commas. Inline scripts are hashed into the policy, so it needs
 * no 'unsafe-inline' for scripts or styles.
 */
function headerRules(csp) {
  return [
    {
      pattern: '/*',
      headers: {
        'Content-Security-Policy': csp,
        'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'accelerometer=(), browsing-topics=(), camera=(), geolocation=(), gyroscope=(), microphone=(), payment=(), usb=()',
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Resource-Policy': 'same-origin',
      },
    },
    // Content-hashed by the build: safe to keep for a year.
    { pattern: '/_astro/*', headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    { pattern: '/fonts/*', headers: { 'Cache-Control': 'public, max-age=2592000' } },
    { pattern: '/og/*', headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } },
  ];
}

function securityHeaders() {
  return {
    name: 'comply-security-headers',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        const hashes = new Set();
        const walk = (d) => {
          for (const f of readdirSync(d, { withFileTypes: true })) {
            const p = join(d, f.name);
            if (f.isDirectory()) walk(p);
            else if (f.name.endsWith('.html')) {
              const html = readFileSync(p, 'utf8');
              for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)) {
                hashes.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
              }
            }
          }
        };
        walk(out);
        const csp = [
          "default-src 'self'",
          `script-src 'self'${hashes.size ? ` ${[...hashes].join(' ')}` : ''}`,
          "style-src 'self'",
          "img-src 'self' data:",
          "font-src 'self'",
          "connect-src 'self'",
          "manifest-src 'self'",
          "base-uri 'self'",
          "form-action 'self'",
          "frame-ancestors 'none'",
          "object-src 'none'",
          'upgrade-insecure-requests',
        ].join('; ');
        const rules = headerRules(csp);
        const file = rules.map((r) => [r.pattern, ...Object.entries(r.headers).map(([k, v]) => `  ${k}: ${v}`)].join('\n')).join('\n\n');
        writeFileSync(join(out, '_headers'), `# Generated at build by astro.config.mjs. Edit the rules there.\n${file}\n`);
      },
    },
  };
}

const dates = reviewDates();

// https://astro.build/config
export default defineConfig({
  site: SITE,
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/lab/'),
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/\/$/, '') || '/';
        const lastmod = dates.get(path);
        return { ...item, url: path === '/' ? `${SITE}/` : `${SITE}${path}`, ...(lastmod ? { lastmod: `${lastmod}T00:00:00.000Z` } : {}) };
      },
    }),
    securityHeaders(),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Never inline a script or asset into the HTML, so the CSP can stay strict.
      assetsInlineLimit: 0,
    },
  },
  build: {
    // External, hashed, cached stylesheets: no inline <style>, no 'unsafe-inline'.
    inlineStylesheets: 'never',
    format: 'file',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
});
