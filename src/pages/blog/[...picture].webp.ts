import type { APIRoute, GetStaticPaths } from 'astro';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { SMALL, pictureOf, readPicture, smallPath } from '@/lib/pictures';

/** The phone version of each blog picture: /blog/<slug>/<file>-720.webp. */
export const getStaticPaths: GetStaticPaths = () => {
  const root = join(process.cwd(), 'public', 'blog');
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .map((file) => `/blog/${file}`)
    .filter((src) => pictureOf(src)?.srcset)
    .map((src) => ({ params: { picture: smallPath(src).replace(/^\/blog\/|\.webp$/g, '') }, props: { src } }));
};

export const GET: APIRoute = async ({ props }) => {
  const picture = await sharp(readPicture(props.src as string)).resize({ width: SMALL }).webp({ quality: 78 }).toBuffer();
  return new Response(new Uint8Array(picture), { headers: { 'Content-Type': 'image/webp' } });
};
