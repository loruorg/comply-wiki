import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pictureOf } from './src/lib/pictures.ts';
import { markdownCopies } from './scripts/markdown.mjs';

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
  for (const p of ['/', '/compare', '/crosswalk', '/deadlines', '/about']) pages.set(p, newest);
  return pages;
}

/**
 * Dates of the pages written in src/data: each entry of these files has the
 * date its text last changed, and a hub is as current as its newest entry. A comparison also shows the facts of its
 * two frameworks, so it is as current as the newest of the three.
 */
function guideDates(frameworkDates) {
  const source = (file) => readFileSync(fileURLToPath(new URL(`./src/data/${file}.ts`, import.meta.url)), 'utf8');
  const pages = new Map();
  const latest = (days) => days.filter(Boolean).sort().at(-1);
  for (const [file, prefix] of Object.entries({ comparisons: '/compare', situations: '/situations', templates: '/templates' })) {
    const group = [];
    for (const [, slug, updated] of source(file).matchAll(/^ {4}slug: '([^']+)',\n {4}updated: '(\d{4}-\d{2}-\d{2})',/gm)) {
      const shown = file === 'comparisons' ? slug.split('-vs-').map((s) => frameworkDates.get(`/${s}`)) : [];
      pages.set(`${prefix}/${slug}`, latest([updated, ...shown]));
      group.push(updated);
    }
    if (prefix !== '/compare') pages.set(prefix, latest(group));
  }
  const tools = [...source('tools').matchAll(/path: '([^']+)',[\s\S]*?updated: '(\d{4}-\d{2}-\d{2})'/g)];
  for (const [, path, updated] of tools) pages.set(path, updated);
  pages.set('/tools', latest(tools.map((t) => t[2])));
  pages.set('/glossary', /GLOSSARY_UPDATED = '([^']+)'/.exec(source('glossary'))?.[1]);
  pages.set('/research/shared-controls', /updated: '([^']+)'/.exec(source('research'))?.[1]);
  const vendors = source('vendors');
  pages.set('/alternatives/vanta', latest([...vendors.matchAll(/(?:updated|checked): '(\d{4}-\d{2}-\d{2})'/g)].map((m) => m[1])));
  return pages;
}

/**
 * Blog posts for the sitemap: each post's last change from its front matter,
 * and the index as current as its newest post. With no posts the index is
 * noindex and stays out of the sitemap.
 */
function blogDates() {
  const dir = fileURLToPath(new URL('./src/content/blog/', import.meta.url));
  const pages = new Map();
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.md'));
  } catch {
    // No content folder yet: no posts.
  }
  for (const file of files) {
    const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, file), 'utf8'))?.[1] ?? '';
    const date = (key) => new RegExp(`^${key}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, 'm').exec(head)?.[1];
    const day = [date('publishDate'), date('updatedDate')].filter(Boolean).sort().at(-1);
    if (day) pages.set(`/blog/${file.replace(/\.md$/, '')}`, day);
  }
  const newest = [...pages.values()].sort().at(-1);
  if (newest) pages.set('/blog', newest);
  return { pages, count: files.length };
}

/** Integration pages for the sitemap: the `updated` date of each, and the list as current as the newest. */
function integrationDates() {
  const dir = fileURLToPath(new URL('./src/content/integrations/', import.meta.url));
  const pages = new Map();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const day = /^updated:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(readFileSync(join(dir, file), 'utf8'))?.[1];
    if (day) pages.set(`/integrations/${file.replace(/\.md$/, '')}`, day);
  }
  const newest = [...pages.values()].sort().at(-1);
  if (newest) pages.set('/integrations', newest);
  return pages;
}

const rowHeads = {
  name: 'comply-row-heads',
  element: [
    {
      // A table whose first column has no title is a list of facts: that column names the rows.
      filter: ['table'],
      visit: (node) => {
        const find = (parent, name) => (parent?.children ?? []).filter((c) => c.tagName === name);
        const [corner] = find(find(find(node, 'thead')[0], 'tr')[0], 'th');
        const words = (n) => n.value ?? (n.children ?? []).map(words).join('');
        if (!corner || words(corner).trim()) return undefined;
        const first = (row, change) => {
          const cell = row.children.findIndex((c) => c.tagName === 'td' || c.tagName === 'th');
          return { ...row, children: row.children.map((c, i) => (i === cell ? change(c) : c)) };
        };
        const rows = (part, change) => ({ ...part, children: part.children.map((r) => (r.tagName === 'tr' ? first(r, change) : r)) });
        return {
          ...node,
          children: node.children.map((part) => {
            if (part.tagName === 'thead') return rows(part, (c) => ({ ...c, tagName: 'td' }));
            if (part.tagName === 'tbody') return rows(part, (c) => ({ ...c, tagName: 'th', properties: { ...c.properties, scope: 'row' } }));
            return part;
          }),
        };
      },
    },
  ],
};

/**
 * Markdown is used by blog posts and integration pages. The page title is the post's one h1,
 * so a body h1 becomes an h2; wide tables scroll inside their own region;
 * column alignment becomes a class, because the Content Security Policy
 * forbids inline styles; the footnotes are the post's sources.
 */
const blogBody = {
  name: 'comply-blog-body',
  element: [
    { filter: ['h1'], visit: (node) => ({ ...node, tagName: 'h2' }) },
    {
      filter: ['h2'],
      visit: (node) => (node.properties?.id === 'footnote-label' ? { ...node, properties: { ...node.properties, className: ['bp-sources'] } } : undefined),
    },
    {
      filter: ['th', 'td'],
      visit: (node) => {
        const { style, ...properties } = node.properties ?? {};
        if (style === undefined) return undefined;
        const align = /text-align:\s*(left|right|center)/.exec(String(style))?.[1];
        return { ...node, properties: align ? { ...properties, className: [`ta-${align}`] } : properties };
      },
    },
    {
      filter: ['table'],
      visit: (node, ctx) => {
        ctx.wrapNode(node, { type: 'element', tagName: 'div', properties: { className: ['bp-table'], role: 'region', ariaLabel: 'Table', tabIndex: 0 }, children: [] });
      },
    },
    {
      // A whole paragraph in bold is plain text. A short bold line is a label and stays.
      // The "Facts checked on" line goes: pages do not show the date of a review.
      filter: ['p'],
      visit: (node, ctx) => {
        const [only, ...rest] = node.children;
        if (rest.length === 0 && /^Facts checked on .+ against \d+ sources?\.$/.test(only?.value ?? '')) {
          ctx.removeNode(node);
          return undefined;
        }
        const length = (n) => n.value?.length ?? (n.children ?? []).reduce((sum, c) => sum + length(c), 0);
        return rest.length === 0 && only?.tagName === 'strong' && length(only) > 80 ? { ...node, children: only.children } : undefined;
      },
    },
    {
      filter: ['img'],
      visit: (node, ctx) => {
        // "Illustration for <heading>" repeats the heading above it: the picture is decoration.
        if (/^illustration for /i.test(String(node.properties?.alt ?? ''))) ctx.setProperty(node, 'alt', '');
        ctx.setProperty(node, 'loading', 'lazy');
        ctx.setProperty(node, 'decoding', 'async');
        const { srcset, ...rest } = pictureOf(String(node.properties?.src ?? '')) ?? {};
        for (const [name, value] of Object.entries({ srcSet: srcset, ...rest })) if (value !== undefined) ctx.setProperty(node, name, value);
      },
    },
  ],
};

/**
 * Response headers, written to the static asset server's _headers file. Each
 * header is set by exactly one matching rule, because the asset server joins repeated
 * values with commas; a rule that replaces a header detaches it first. Inline
 * scripts are hashed into the policy, so it needs no 'unsafe-inline' for
 * scripts or styles.
 */
function headerRules(csp, blogCsp) {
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
    // Blog posts may show pictures from another host and the one video embed
    // posts carry. The rule detaches the site-wide policy and sets its own.
    { pattern: '/blog/*', detach: ['Content-Security-Policy'], headers: { 'Content-Security-Policy': blogCsp } },
    // The data files are for other programs too, in a browser included.
    {
      pattern: '/api/*',
      detach: ['Cross-Origin-Resource-Policy'],
      headers: { 'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin' },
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
        const policy = (img, frame) =>
          [
            "default-src 'self'",
            `script-src 'self'${hashes.size ? ` ${[...hashes].join(' ')}` : ''}`,
            "style-src 'self'",
            `img-src ${img}`,
            "font-src 'self'",
            "connect-src 'self'",
            "manifest-src 'self'",
            ...(frame ? [`frame-src ${frame}`] : []),
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
            "object-src 'none'",
            'upgrade-insecure-requests',
          ].join('; ');
        const rules = headerRules(policy("'self' data:"), policy("'self' data: https:", 'https://www.youtube-nocookie.com'));
        const file = rules
          .map((r) => [r.pattern, ...(r.detach ?? []).map((k) => `  ! ${k}`), ...Object.entries(r.headers).map(([k, v]) => `  ${k}: ${v}`)].join('\n'))
          .join('\n\n');
        writeFileSync(join(out, '_headers'), `# Generated at build by astro.config.mjs. Edit the rules there.\n${file}\n`);
      },
    },
  };
}

const dates = reviewDates();
const blog = blogDates();
for (const [path, day] of [...guideDates(dates), ...blog.pages, ...integrationDates()]) dates.set(path, day);

// https://astro.build/config
export default defineConfig({
  site: SITE,
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/lab/') && (blog.count > 0 || !/\/blog(\/|$)/.test(new URL(page).pathname)),
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/\/$/, '') || '/';
        const lastmod = dates.get(path);
        return { ...item, url: path === '/' ? `${SITE}/` : `${SITE}${path}`, ...(lastmod ? { lastmod: `${lastmod}T00:00:00.000Z` } : {}) };
      },
    }),
    securityHeaders(),
    markdownCopies(),
  ],
  markdown: {
    syntaxHighlight: false,
    processor: satteri({
      features: { smartPunctuation: { dashes: false }, gfm: { footnotes: { label: 'Sources' } } },
      hastPlugins: [rowHeads, blogBody],
    }),
  },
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
