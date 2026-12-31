import { closeSync, existsSync, openSync, readFileSync, readSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Size and phone version of a picture in public/blog. The posts name one file;
 * the build makes a second one at the width of the text column, so a phone
 * loads about half the bytes, and the size keeps the page from moving.
 */
export const SMALL = 720;
const PUBLIC = join(process.cwd(), 'public');
const LOCAL = /^\/blog\/[^/]+\/[^/]+\.webp$/;

/** Width and height from the header of a WebP file. */
function webpSize(file: string): { width: number; height: number } | undefined {
  const head = Buffer.alloc(30);
  const fd = openSync(file, 'r');
  readSync(fd, head, 0, 30, 0);
  closeSync(fd);
  const kind = head.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return { width: head.readUInt16LE(26) & 0x3fff, height: head.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8X') return { width: head.readUIntLE(24, 3) + 1, height: head.readUIntLE(27, 3) + 1 };
  if (kind === 'VP8L') {
    const bits = head.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return undefined;
}

export const smallPath = (src: string): string => src.replace(/\.webp$/, `-${SMALL}.webp`);
export const readPicture = (src: string): Buffer => readFileSync(join(PUBLIC, src));

/** Attributes for an <img>, or none for a picture that is not ours. */
export function pictureOf(src: string): { width: number; height: number; srcset?: string; sizes?: string } | undefined {
  const file = join(PUBLIC, src);
  if (!LOCAL.test(src) || !existsSync(file)) return undefined;
  const size = webpSize(file);
  if (!size) return undefined;
  if (size.width <= SMALL) return size;
  return { ...size, srcset: `${smallPath(src)} ${SMALL}w, ${src} ${size.width}w`, sizes: '(min-width: 768px) 704px, calc(100vw - 2rem)' };
}
