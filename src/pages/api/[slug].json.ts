import type { APIRoute, GetStaticPaths } from 'astro';
import { frameworks } from '@/data/frameworks';
import type { Framework } from '@/data/types';
import { frameworkData, json } from '@/lib/export';

export const getStaticPaths: GetStaticPaths = () => frameworks.map((f) => ({ params: { slug: f.slug }, props: { f } }));

export const GET: APIRoute = ({ props }) => json(frameworkData(props.f as Framework));
