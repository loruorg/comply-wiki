import type { APIRoute } from 'astro';
import { allPosts, postPath, summary } from '@/lib/blog';
import { SITE, abs } from '@/lib/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 feed of every post, newest first. */
export const GET: APIRoute = async () => {
  const posts = await allPosts();
  const items = posts.map((p) => {
    const url = abs(postPath(p.id));
    return [
      '    <item>',
      `      <title>${esc(p.data.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${p.data.publishDate.toUTCString()}</pubDate>`,
      `      <description>${esc(summary(p))}</description>`,
      ...p.data.tags.map((t) => `      <category>${esc(t)}</category>`),
      ...(p.data.author ? [`      <dc:creator>${esc(p.data.author)}</dc:creator>`] : []),
      '    </item>',
    ].join('\n');
  });
  const newest = posts.map((p) => p.data.updatedDate ?? p.data.publishDate).sort((a, b) => b.getTime() - a.getTime())[0];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${esc(SITE.name)} blog</title>`,
    `    <link>${abs('/blog')}</link>`,
    `    <description>Articles from ${esc(SITE.name)} on the compliance work SaaS companies get asked for.</description>`,
    '    <language>en</language>',
    `    <atom:link href="${abs('/blog/rss.xml')}" rel="self" type="application/rss+xml" />`,
    ...(newest ? [`    <lastBuildDate>${newest.toUTCString()}</lastBuildDate>`] : []),
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
