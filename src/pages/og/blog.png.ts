import type { APIRoute } from 'astro';
import { renderOg } from '@/lib/og';
import { allPosts } from '@/lib/blog';
import { SITE } from '@/lib/site';
import { plural } from '@/lib/text';

export const GET: APIRoute = async () => {
  const n = (await allPosts()).length;
  const png = await renderOg({
    kind: 'page',
    title: 'Blog',
    subtitle: 'Articles on the compliance work SaaS companies get asked for.',
    foot: n > 0 ? `${n} ${plural(n, 'post')}` : SITE.name,
    url: `${SITE.url.replace(/^https?:\/\//, '')}/blog`,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
