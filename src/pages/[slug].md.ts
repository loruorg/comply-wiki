import type { APIRoute, GetStaticPaths } from 'astro';
import { frameworks } from '@/data/frameworks';
import { frameworkToMarkdown } from '@/lib/markdown';
import type { Framework } from '@/data/types';

/**
 * A markdown twin of every framework page, generated from the same object that
 * renders the HTML, so the two cannot drift. Cheap for an agent or an LLM to
 * consume, and readable for anyone who would rather have plain text.
 */
export const getStaticPaths: GetStaticPaths = () =>
  frameworks.map((f) => ({ params: { slug: f.slug }, props: { f } }));

export const GET: APIRoute = ({ props }) =>
  new Response(frameworkToMarkdown(props.f as Framework), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
