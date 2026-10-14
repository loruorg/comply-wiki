import type { APIRoute } from 'astro';
import { markSvg, pngOf } from '@/lib/icons';

export const GET: APIRoute = () =>
  new Response(new Uint8Array(pngOf(markSvg(180, { tabs: true, pad: 24 }), 180)), { headers: { 'Content-Type': 'image/png' } });
