import type { APIRoute } from 'astro';
import { icoOf, markSvg, pngOf } from '@/lib/icons';

export const GET: APIRoute = () => {
  const images = [16, 32, 48].map((size) => ({ size, png: pngOf(markSvg(size, { tabs: false }), size) }));
  return new Response(new Uint8Array(icoOf(images)), { headers: { 'Content-Type': 'image/x-icon' } });
};
