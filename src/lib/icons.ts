import { Resvg } from '@resvg/resvg-js';
import { HEX, SECTION_HEX } from './colors';

/**
 * The mark: a handbook's cover with a tick, and at sizes where they can be
 * seen, the four section tabs standing out of its fore-edge. Rendered to PNG
 * at build time; nothing here ships as script.
 */
export function markSvg(size: number, opts: { tabs?: boolean; pad?: number; bg?: string } = {}): string {
  const pad = opts.pad ?? 0;
  const tabs = opts.tabs ?? size >= 64;
  const bg = opts.bg ?? HEX.card;
  // Drawn on a 32-unit grid, then scaled into the padded square.
  const k = (size - pad * 2) / 32;
  const t = (x: number) => (pad + x * k).toFixed(2);
  const s = (x: number) => (x * k).toFixed(2);
  const bookRight = tabs ? 26 : 29.5;
  let tabRects = '';
  if (tabs) {
    const colors = [SECTION_HEX.attest, SECTION_HEX.privacy, SECTION_HEX.sector, SECTION_HEX.framework];
    colors.forEach((c, i) => {
      tabRects += `<rect x="${t(bookRight)}" y="${t(4.5 + i * 6)}" width="${s(3.6)}" height="${s(5)}" fill="${c}"/>`;
    });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" fill="${bg}"/>
${tabRects}
<rect x="${t(2.5)}" y="${t(2.5)}" width="${s(bookRight - 2.5)}" height="${s(27)}" fill="${HEX.card}" stroke="${HEX.ink}" stroke-width="${s(2.5)}"/>
<path d="M${t(7.5)} ${t(16.4)} L${t(12.6)} ${t(21.6)} L${t(tabs ? 21.5 : 24)} ${t(8.8)}" fill="none" stroke="${HEX.ink}" stroke-width="${s(4)}" stroke-linecap="square"/>
</svg>`;
}

export function pngOf(svg: string, width: number): Buffer {
  return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng());
}

/** A .ico holding PNG images, which every current browser reads. */
export function icoOf(images: { size: number; png: Buffer }[]): Buffer {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach((im, i) => {
    const o = 6 + i * 16;
    head.writeUInt8(im.size >= 256 ? 0 : im.size, o);
    head.writeUInt8(im.size >= 256 ? 0 : im.size, o + 1);
    head.writeUInt8(0, o + 2);
    head.writeUInt8(0, o + 3);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(im.png.length, o + 8);
    head.writeUInt32LE(offset, o + 12);
    offset += im.png.length;
  });
  return Buffer.concat([head, ...images.map((im) => im.png)]);
}
