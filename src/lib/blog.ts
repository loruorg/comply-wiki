import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Posts per index page. */
export const PER_PAGE = 20;

export const postPath = (id: string): string => `/blog/${id}`;
export const indexPath = (page: number): string => (page <= 1 ? '/blog' : `/blog/page/${page}`);

/** YYYY-MM-DD of a front matter date, which is midnight UTC. */
export const isoDay = (d: Date): string => d.toISOString().slice(0, 10);

/** Every post, newest first. */
export async function allPosts(): Promise<Post[]> {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime() || a.data.title.localeCompare(b.data.title));
}

/** The words of a Markdown body, without code, URLs or markup. */
function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[\^[^\]]+\]:?/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)]|\|)\s?/gm, '')
    .replace(/[*_~|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function wordCount(post: Post): number {
  const text = plainText(post.body ?? '');
  return text ? text.split(' ').length : 0;
}

export const readingMinutes = (post: Post): number => Math.max(1, Math.round(wordCount(post) / 230));

/** The post's description, or the opening of its body cut on a word. */
export function summary(post: Post): string {
  if (post.data.description) return post.data.description;
  const text = plainText(post.body ?? '');
  if (text.length <= 155) return text || post.data.title;
  const cut = text.slice(0, 152);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:]$/, '')}...`;
}

/** Up to n other posts: most shared tags first, then newest. */
export function related(post: Post, all: Post[], n = 3): Post[] {
  const tags = new Set(post.data.tags.map((t) => t.toLowerCase()));
  return all
    .filter((p) => p.id !== post.id)
    .map((p, i) => ({ p, i, shared: p.data.tags.filter((t) => tags.has(t.toLowerCase())).length }))
    .sort((a, b) => b.shared - a.shared || a.i - b.i)
    .slice(0, n)
    .map((x) => x.p);
}

/** JSON for a `<script type="application/ld+json">` element, escaped so no value can close it. */
export const ldJson = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
