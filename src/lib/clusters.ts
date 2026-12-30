import { frameworks, bySlug } from '@/data/frameworks';
import type { Framework } from '@/data/types';
import { COMPARISONS, comparisonPath } from '@/data/comparisons';
import { SITUATIONS, situationPath } from '@/data/situations';
import { TEMPLATES, templatePath } from '@/data/templates';
import { allIntegrations, integrationPath } from '@/lib/integrations';
import { allPosts, postPath, type Post } from '@/lib/blog';

export interface Link {
  href: string;
  text: string;
}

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

/** Posts that compare two or more frameworks. */
const isComparison = (p: Post) => frameworksOf(p).length > 1;

const touches = (slugs: string[], mine: string[]) => slugs.length === 0 || mine.some((s) => slugs.includes(s));

/** Every comparison on the site that involves one of the given frameworks (all of them for an empty list). */
export async function compareLinks(slugs: string[]): Promise<Link[]> {
  const pages = COMPARISONS.filter((c) => touches(slugs, [c.a, c.b])).map((c) => ({ href: comparisonPath(c), text: c.h1 }));
  const posts = (await allPosts())
    .filter((p) => isComparison(p) && touches(slugs, frameworksOf(p).map((f) => f.slug)))
    .map((p) => ({ href: postPath(p.id), text: p.data.title }));
  return [...pages, ...posts];
}

/** Every other post on one of the given frameworks, newest first. */
export async function guideLinks(slugs: string[]): Promise<Link[]> {
  return (await allPosts())
    .filter((p) => !isComparison(p) && frameworksOf(p).some((f) => slugs.includes(f.slug)))
    .map((p) => ({ href: postPath(p.id), text: p.data.title }));
}

/** Situations that bring this framework. */
export const situationLinks = (slug: string): Link[] =>
  SITUATIONS.filter((s) => s.stack.some((x) => x.slug === slug)).map((s) => ({ href: situationPath(s), text: s.h1 }));

/** Templates whose record this framework asks for. */
export const templateLinks = (slug: string): Link[] =>
  TEMPLATES.filter((t) => t.cites.some((m) => m.slug === slug)).map((t) => ({ href: templatePath(t), text: t.h1 }));

/** Tools and formats the checklists can go to. */
export const integrationLinks = async (): Promise<Link[]> =>
  (await allIntegrations()).map((i) => ({ href: integrationPath(i.id), text: i.data.title }));
