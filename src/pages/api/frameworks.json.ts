import type { APIRoute } from 'astro';
import { frameworkList, json } from '@/lib/export';

export const GET: APIRoute = () => json(frameworkList());
