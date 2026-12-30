import type { APIRoute, GetStaticPaths } from 'astro';
import { frameworks } from '@/data/frameworks';
import { SECTIONS, SECTION_ORDER } from '@/data/types';
import { allPosts } from '@/lib/blog';
import { blogToMarkdown, compareToMarkdown, crosswalkToMarkdown, deadlinesToMarkdown, frameworkToMarkdown, indexToMarkdown, sectionToMarkdown } from '@/lib/markdown';

/**
 * Markdown copies made from the same objects that render the HTML, for the pages whose layout is a
 * figure or a control. scripts/markdown.mjs makes the copy of every other page from its HTML.
 */
export const getStaticPaths: GetStaticPaths = async () =>
  Object.entries({
    index: indexToMarkdown(),
    compare: compareToMarkdown(),
    crosswalk: crosswalkToMarkdown(),
    deadlines: deadlinesToMarkdown(),
    blog: blogToMarkdown(await allPosts()),
    ...Object.fromEntries(SECTION_ORDER.map((key) => [SECTIONS[key].slug.slice(1), sectionToMarkdown(key)])),
    ...Object.fromEntries(frameworks.map((f) => [f.slug, frameworkToMarkdown(f)])),
  }).map(([copy, text]) => ({ params: { copy }, props: { text } }));

export const GET: APIRoute = ({ props }) => new Response(String(props.text), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
