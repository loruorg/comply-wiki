import type { APIRoute } from 'astro';
import { crosswalkData, json } from '@/lib/export';

export const GET: APIRoute = () => json(crosswalkData());
