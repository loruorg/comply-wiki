import { frameworks, bySlug } from '@/data/frameworks';
import type { Framework } from '@/data/types';
import type { Post } from '@/lib/blog';

/**
 * Which framework pages a post belongs to, read from its slug and title. Posts
 * are written outside this repo and carry free-text tags, so the names in the
 * title are the only reliable signal.
 */
const NAMES: Record<string, RegExp> = {
  'soc-2': /\bsoc(?:[ -]?2|-audit)?\b/i,
  'iso-27001': /\biso[ -]27001\b/i,
  'iso-27701': /\biso[ -]27701\b/i,
  hitrust: /\bhitrust\b/i,
  fedramp: /\bfedramp\b/i,
  gdpr: /\bgdpr\b/i,
  ccpa: /\b(?:ccpa|cpra)\b/i,
  hipaa: /\b(?:hipaa|baa)\b/i,
  'pci-dss': /\b(?:pci(?:[ -]dss)?|saq)\b/i,
  'eu-ai-act': /\bai[ -]act\b/i,
  dora: /\bdora\b/i,
  'nist-csf': /\bnist\b/i,
};

for (const f of frameworks) if (!NAMES[f.slug]) throw new Error(`clusters: no name pattern for ${f.slug}`);

export function frameworksOf(post: Post): Framework[] {
  const text = `${post.id} ${post.data.title}`;
  return frameworks.filter((f) => NAMES[f.slug]!.test(text));
}

export const postsOn = (slug: string, all: Post[]): Post[] => all.filter((p) => frameworksOf(p).some((f) => f.slug === slug));

/** Up to n other posts: shared frameworks count most, then shared tags, then the newest. */
export function related(post: Post, all: Post[], n = 4): Post[] {
  const mine = new Set(frameworksOf(post).map((f) => f.slug));
  const tags = new Set(post.data.tags.map((t) => t.toLowerCase()));
  return all
    .filter((p) => p.id !== post.id)
    .map((p, i) => ({
      p,
      i,
      score: frameworksOf(p).filter((f) => mine.has(f.slug)).length * 3 + p.data.tags.filter((t) => tags.has(t.toLowerCase())).length,
    }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, n)
    .map((x) => x.p);
}

export const frameworkOf = (slug: string): Framework => {
  const f = bySlug.get(slug);
  if (!f) throw new Error(`no framework ${slug}`);
  return f;
};
