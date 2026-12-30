import type { APIRoute, GetStaticPaths } from 'astro';
import { TEMPLATES, templatePath, type Template } from '@/data/templates';
import { abs } from '@/lib/site';
import { tableXlsx } from '@/lib/xlsx';

export const getStaticPaths: GetStaticPaths = () => TEMPLATES.map((t) => ({ params: { slug: t.slug }, props: { t } }));

export const GET: APIRoute = ({ props }) => {
  const t = props.t as Template;
  const notes = [
    t.h1,
    abs(templatePath(t)),
    'A reference, not legal advice. Use and adapt it in your own work: comply.wiki/terms',
    '',
    ...t.steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    ...t.columns.map((c) => `${c.name}: ${c.what}`),
  ];
  return new Response(new Uint8Array(tableXlsx(t.sheet, t.columns, t.rows, notes)), {
    headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
};
