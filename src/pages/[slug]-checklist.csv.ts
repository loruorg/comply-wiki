import type { APIRoute, GetStaticPaths } from 'astro';
import { frameworks } from '@/data/frameworks';
import type { Framework } from '@/data/types';
import { checklistCsv } from '@/lib/export';

export const getStaticPaths: GetStaticPaths = () => frameworks.map((f) => ({ params: { slug: f.slug }, props: { f } }));

export const GET: APIRoute = ({ props }) => new Response(checklistCsv(props.f as Framework), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
