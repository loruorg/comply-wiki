import type { APIRoute, GetStaticPaths } from 'astro';
import { markSvg, pngOf } from '@/lib/icons';

/** Manifest icons: 192 and 512, plus a maskable 512 with its safe zone. */
export const getStaticPaths: GetStaticPaths = () => [
  { params: { size: '192' }, props: { px: 192, pad: 18 } },
  { params: { size: '512' }, props: { px: 512, pad: 48 } },
  { params: { size: 'maskable-512' }, props: { px: 512, pad: 104 } },
];

export const GET: APIRoute = ({ props }) => {
  const { px, pad } = props as { px: number; pad: number };
  return new Response(new Uint8Array(pngOf(markSvg(px, { tabs: true, pad }), px)), { headers: { 'Content-Type': 'image/png' } });
};
