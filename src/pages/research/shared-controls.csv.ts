import type { APIRoute } from 'astro';
import { toCsv } from '@/lib/export';
import { overlapRows } from '@/lib/overlap';

export const GET: APIRoute = () => new Response(toCsv(overlapRows()), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
