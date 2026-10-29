import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg } from '@/lib/og';
import { allPosts, isoDay, readingMinutes, summary, type Post } from '@/lib/blog';
import { SITE, stampDate } from '@/lib/site';

/** A share card for each post that has no picture of its own. */
export const getStaticPaths: GetStaticPaths = async () =>
  (await allPosts()).filter((post) => !post.data.image).map((post) => ({ params: { slug: post.id }, props: { post } }));

export const GET: APIRoute = async ({ props }) => {
  const post = props.post as Post;
  const png = await renderOg({
    kind: 'post',
    title: post.data.title,
    description: summary(post),
    date: `${stampDate(isoDay(post.data.publishDate))} · ${readingMinutes(post)} min read`,
    foot: post.data.tags.slice(0, 3).join(' · ') || `${SITE.name} blog`,
    url: `${SITE.url.replace(/^https?:\/\//, '')}/blog`,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
