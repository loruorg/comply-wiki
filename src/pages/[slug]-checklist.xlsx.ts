import type { APIRoute, GetStaticPaths } from 'astro';
import { frameworks } from '@/data/frameworks';
import type { Framework } from '@/data/types';
import { checklistXlsx } from '@/lib/xlsx';

export const getStaticPaths: GetStaticPaths = () => frameworks.map((f) => ({ params: { slug: f.slug }, props: { f } }));

export const GET: APIRoute = ({ props }) =>
  new Response(new Uint8Array(checklistXlsx(props.f as Framework)), {
    headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
