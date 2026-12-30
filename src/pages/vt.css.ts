import type { APIRoute } from 'astro';
import { frameworks } from '@/data/frameworks';
import { SECTION_ORDER } from '@/data/types';

/**
 * View transition names, one rule per name. Parts that exist on two pages
 * carry the same data-vt there, so the browser moves them from one page to
 * the next. Generated from the registry, so a new framework needs no CSS.
 */
export const GET: APIRoute = () => {
  const names = [
    'rh',
    'hub',
    ...frameworks.flatMap((f) => [`des-${f.slug}`, `code-${f.slug}`]),
    ...SECTION_ORDER.map((s) => `tab-${s}`),
    ...['index', ...SECTION_ORDER, 'crosswalk', 'deadlines', 'compare', 'tools', 'blog'].map((k) => `thumb-${k}`),
  ];
  const css = names.map((n) => `[data-vt='${n}']{view-transition-name:${n}}`).join('\n');
  return new Response(`${css}\n`, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
};
