import type { APIRoute, GetStaticPaths } from 'astro';
import { frameworks } from '@/data/frameworks';
import type { Framework } from '@/data/types';
import { calendar } from '@/lib/calendar';
import { BOOK_DATES } from '@/lib/timeline';

/** The dates of one framework as a calendar feed. */
export const getStaticPaths: GetStaticPaths = () => frameworks.map((f) => ({ params: { slug: f.slug }, props: { f } }));

export const GET: APIRoute = ({ props }) => {
  const f = props.f as Framework;
  return calendar(BOOK_DATES.filter((d) => d.slug === f.slug), `${f.designation} dates`, `Dates from comply.wiki/${f.slug}`);
};
