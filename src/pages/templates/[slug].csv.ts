import type { APIRoute, GetStaticPaths } from 'astro';
import { TEMPLATES, type Template } from '@/data/templates';
import { toCsv } from '@/lib/export';

export const getStaticPaths: GetStaticPaths = () => TEMPLATES.map((t) => ({ params: { slug: t.slug }, props: { t } }));

export const GET: APIRoute = ({ props }) => {
  const t = props.t as Template;
  return new Response(toCsv([t.columns.map((c) => c.name), ...t.rows]), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};
