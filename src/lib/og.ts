import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HEX, SECTION_HEX } from './colors';
import { SITE } from './site';
import type { SectionKey } from '@/data/types';

/**
 * Build-time share cards, 1200 by 630, in the handbook's own grammar: the
 * running head, the thumb tabs on the fore-edge, the designation set at the
 * condensed end of the width axis, the condition boxed. The fonts are static
 * instances of the same Archivo the site uses, cut at the site's widths, and
 * stay out of public/ so they never ship to a reader.
 */
const fontPath = (name: string) => join(process.cwd(), 'src/assets/og-fonts', `${name}.ttf`);

const fonts = [
  { name: 'Display', data: readFileSync(fontPath('ArchivoDisplay')), weight: 700 as const, style: 'normal' as const },
  { name: 'Label', data: readFileSync(fontPath('ArchivoLabel')), weight: 600 as const, style: 'normal' as const },
  { name: 'Head', data: readFileSync(fontPath('ArchivoHead')), weight: 700 as const, style: 'normal' as const },
  { name: 'Body', data: readFileSync(fontPath('ArchivoBody')), weight: 400 as const, style: 'normal' as const },
  { name: 'Mono', data: readFileSync(fontPath('JetBrainsMono-Regular')), weight: 400 as const, style: 'normal' as const },
  { name: 'Mono', data: readFileSync(fontPath('JetBrainsMono-Bold')), weight: 700 as const, style: 'normal' as const },
];

type Style = Record<string, string | number>;
type Node = { type: string; props: { style?: Style; children?: Node | Node[] | string } };

const el = (type: string, style: Style, children?: Node | Node[] | string): Node => ({ type, props: { style: { display: 'flex', ...style }, children } });

const SECTIONS: { key: SectionKey; label: string; code: string }[] = [
  { key: 'attest', label: 'Attestations', code: 'ATT' },
  { key: 'privacy', label: 'Privacy law', code: 'PRV' },
  { key: 'sector', label: 'Sector regimes', code: 'SEC' },
  { key: 'framework', label: 'Frameworks', code: 'FWK' },
];

export interface OgFact {
  k: string;
  v: string;
}

export type OgCard =
  | { kind: 'framework'; section: SectionKey; code: string; designation: string; fullName: string; condition: string; facts: OgFact[]; foot: string; url: string }
  | { kind: 'section'; section: SectionKey; title: string; gloss: string; members: string[]; foot: string; url: string }
  | { kind: 'page'; title: string; subtitle: string; foot: string; url: string; tabs?: { section: SectionKey; count: number }[] }
  | { kind: 'post'; title: string; description: string; date: string; foot: string; url: string };

function clamp(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max).replace(/[,.;:]$/, '')}...`;
}

function displaySize(text: string, max: number): number {
  const n = text.length;
  if (n <= 6) return max;
  if (n <= 9) return Math.round(max * 0.86);
  if (n <= 12) return Math.round(max * 0.72);
  return Math.round(max * 0.56);
}

/** Running head: the band every page of the book carries. */
function runningHead(right: string, rightColor: string, onDark = false): Node {
  const ink = onDark ? '#ffffff' : HEX.ink;
  return el(
    'div',
    { alignItems: 'center', justifyContent: 'space-between', paddingBottom: 18, borderBottom: `1.5px solid ${onDark ? 'rgba(255,255,255,0.55)' : HEX.ink}` },
    [
      el('div', { alignItems: 'center' }, [
        el('div', { width: 34, height: 34, border: `2.5px solid ${ink}`, alignItems: 'center', justifyContent: 'center', marginRight: 16 }, [
          {
            type: 'svg',
            props: {
              width: 18,
              height: 18,
              viewBox: '0 0 16 16',
              children: { type: 'path', props: { d: 'M3 8.4 6.4 11.8 13 3.6', fill: 'none', stroke: ink, 'stroke-width': 2.4, 'stroke-linecap': 'square' } },
            },
          } as unknown as Node,
        ]),
        el('div', { fontFamily: 'Label', fontSize: 20, letterSpacing: 3, color: ink }, 'COMPLY.WIKI'),
        el('div', { width: 1.5, height: 24, backgroundColor: onDark ? 'rgba(255,255,255,0.5)' : HEX.rule2, marginLeft: 18, marginRight: 18 }),
        el('div', { fontFamily: 'Label', fontSize: 15, letterSpacing: 2.5, color: onDark ? 'rgba(255,255,255,0.85)' : HEX.ink3 }, 'QUICK REFERENCE HANDBOOK'),
      ]),
      el('div', { fontFamily: 'Label', fontSize: 16, letterSpacing: 2.5, color: rightColor }, right.toUpperCase()),
    ],
  );
}

/** The fore-edge: four tabs, the page's own pulled out. */
function thumbIndex(active?: SectionKey): Node {
  return el(
    'div',
    { position: 'absolute', right: 0, top: 0, bottom: 0, width: 58, flexDirection: 'column', alignItems: 'flex-end', paddingTop: 96, backgroundColor: HEX.sunk, borderLeft: `1.5px solid ${HEX.rule2}` },
    SECTIONS.map((s) =>
      el(
        'div',
        {
          width: s.key === active ? 60 : 40,
          height: 104,
          marginBottom: 6,
          backgroundColor: SECTION_HEX[s.key],
          borderTopLeftRadius: 5,
          borderBottomLeftRadius: 5,
          alignItems: 'center',
          justifyContent: 'center',
        },
        [el('div', { fontFamily: 'Mono', fontWeight: 700, fontSize: 13, color: '#ffffff', letterSpacing: 1 }, s.code)],
      ),
    ),
  );
}

function footer(left: string, right: string, onDark = false): Node {
  return el('div', { marginTop: 'auto', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'Mono', fontSize: 18, color: onDark ? 'rgba(255,255,255,0.88)' : HEX.ink3 }, [
    el('div', {}, left.toUpperCase()),
    el('div', { fontWeight: 700, color: onDark ? '#ffffff' : HEX.ink }, right),
  ]);
}

function frameworkCard(c: Extract<OgCard, { kind: 'framework' }>): Node {
  const sec = SECTION_HEX[c.section];
  const label = SECTIONS.find((s) => s.key === c.section)!.label;
  return el('div', { width: 1200, height: 630, backgroundColor: HEX.card, position: 'relative', flexDirection: 'column', padding: '40px 110px 36px 52px', boxSizing: 'border-box' }, [
      runningHead(`${c.code} · ${label}`, sec),
      el('div', { alignItems: 'flex-end', marginTop: 26 }, [
        el('div', { fontFamily: 'Display', fontSize: displaySize(c.designation, 150), lineHeight: 0.9, color: HEX.ink, letterSpacing: -1 }, c.designation.toUpperCase()),
      ]),
      el('div', { fontFamily: 'Body', fontSize: 26, color: HEX.ink2, marginTop: 14, maxWidth: 1000 }, clamp(c.fullName, 80)),
      el('div', { flexDirection: 'column', marginTop: 24, borderTop: `4px solid ${sec}`, border: `1.5px solid ${HEX.rule2}`, borderTopWidth: 4, borderTopColor: sec, padding: '16px 22px 18px 22px' }, [
        el('div', { fontFamily: 'Label', fontSize: 14, letterSpacing: 2.5, color: sec }, 'CONDITION'),
        el('div', { fontFamily: 'Body', fontSize: 24, lineHeight: 1.35, color: HEX.ink, marginTop: 8 }, clamp(c.condition, 150)),
      ]),
      el(
        'div',
        { marginTop: 22, justifyContent: 'space-between' },
        c.facts.map((f) =>
          el('div', { flexDirection: 'column', width: 320, borderTop: `1.5px solid ${HEX.ink}`, paddingTop: 10 }, [
            el('div', { fontFamily: 'Label', fontSize: 12, letterSpacing: 2, color: HEX.ink3 }, f.k.toUpperCase()),
            el('div', { fontFamily: 'Head', fontSize: 26, color: HEX.ink, marginTop: 6 }, clamp(f.v, 24)),
          ]),
        ),
      ),
      footer(c.foot, c.url),
    thumbIndex(c.section),
  ]);
}

function sectionCard(c: Extract<OgCard, { kind: 'section' }>): Node {
  const sec = SECTION_HEX[c.section];
  const s = SECTIONS.find((x) => x.key === c.section)!;
  const step = SECTIONS.indexOf(s);
  return el('div', { width: 1200, height: 630, backgroundColor: HEX.sunk, flexDirection: 'column', position: 'relative' }, [
    // The divider's tab, stepped across by its place in the set.
    el('div', { height: 74, alignItems: 'flex-end', paddingLeft: 52 + step * 170 }, [
      el('div', { backgroundColor: sec, borderTopLeftRadius: 6, borderTopRightRadius: 6, padding: '14px 26px 12px 26px', alignItems: 'center' }, [
        el('div', { fontFamily: 'Head', fontSize: 24, letterSpacing: 2, color: '#ffffff' }, s.label.toUpperCase()),
        el('div', { fontFamily: 'Mono', fontSize: 15, color: 'rgba(255,255,255,0.8)', marginLeft: 28 }, s.code),
      ]),
    ]),
    el('div', { flexDirection: 'column', flex: 1, backgroundColor: sec, padding: '30px 52px 36px 52px' }, [
      runningHead('Tab divider', 'rgba(255,255,255,0.9)', true),
      el('div', { fontFamily: 'Display', fontSize: displaySize(c.title, 120), lineHeight: 0.9, color: '#ffffff', marginTop: 28, maxWidth: 1060 }, c.title.toUpperCase()),
      el('div', { fontFamily: 'Body', fontSize: 27, lineHeight: 1.35, color: 'rgba(255,255,255,0.92)', marginTop: 20, maxWidth: 980 }, clamp(c.gloss, 110)),
      el('div', { flexWrap: 'wrap', marginTop: 26 }, c.members.map((m) => el('div', { fontFamily: 'Head', fontSize: 24, color: sec, backgroundColor: '#ffffff', padding: '6px 14px', marginRight: 12, marginBottom: 10, borderRadius: 2 }, m.toUpperCase()))),
      footer(c.foot, c.url, true),
    ]),
  ]);
}

function pageCard(c: Extract<OgCard, { kind: 'page' }>): Node {
  const children: Node[] = [
    runningHead(`Rev ${SITE.revision}`, HEX.ink3),
    el('div', { fontFamily: 'Display', fontSize: c.title.length > 24 ? 96 : 128, lineHeight: 0.88, color: HEX.ink, marginTop: 34, maxWidth: 1040 }, c.title.toUpperCase()),
    el('div', { fontFamily: 'Body', fontSize: 28, lineHeight: 1.35, color: HEX.ink2, marginTop: 20, maxWidth: 960 }, clamp(c.subtitle, 120)),
  ];
  if (c.tabs) {
    children.push(
      el(
        'div',
        { marginTop: 30 },
        c.tabs.map((t) => {
          const s = SECTIONS.find((x) => x.key === t.section)!;
          return el('div', { flexDirection: 'column', width: 246, marginRight: 14 }, [
            el('div', { backgroundColor: SECTION_HEX[t.section], borderTopLeftRadius: 5, borderTopRightRadius: 5, padding: '10px 14px 8px 14px', justifyContent: 'space-between' }, [
              el('div', { fontFamily: 'Head', fontSize: 18, letterSpacing: 1.5, color: '#ffffff' }, s.label.toUpperCase()),
              el('div', { fontFamily: 'Mono', fontSize: 14, color: 'rgba(255,255,255,0.85)' }, String(t.count)),
            ]),
            el('div', { height: 4, backgroundColor: SECTION_HEX[t.section] }),
          ]);
        }),
      ),
    );
  }
  children.push(footer(c.foot, c.url), thumbIndex());
  return el('div', { width: 1200, height: 630, backgroundColor: HEX.card, position: 'relative', flexDirection: 'column', padding: '40px 110px 36px 52px', boxSizing: 'border-box' }, children);
}

/** A blog post: a sentence-case headline, which can run to three lines. */
function postCard(c: Extract<OgCard, { kind: 'post' }>): Node {
  const title = clamp(c.title, 110);
  const size = title.length <= 40 ? 76 : title.length <= 70 ? 62 : 52;
  return el('div', { width: 1200, height: 630, backgroundColor: HEX.card, position: 'relative', flexDirection: 'column', padding: '40px 110px 36px 52px', boxSizing: 'border-box' }, [
    runningHead('Blog', HEX.ink3),
    el('div', { fontFamily: 'Mono', fontSize: 18, letterSpacing: 1, color: HEX.ink3, marginTop: 34 }, c.date.toUpperCase()),
    el('div', { fontFamily: 'Head', fontSize: size, lineHeight: 1.04, letterSpacing: -1, color: HEX.ink, marginTop: 14, maxWidth: 1020 }, title),
    el('div', { fontFamily: 'Body', fontSize: 26, lineHeight: 1.35, color: HEX.ink2, marginTop: 20, maxWidth: 980 }, clamp(c.description, 120)),
    footer(c.foot, c.url),
    thumbIndex(),
  ]);
}

export async function renderOg(input: OgCard): Promise<Buffer> {
  const node =
    input.kind === 'framework' ? frameworkCard(input) : input.kind === 'section' ? sectionCard(input) : input.kind === 'post' ? postCard(input) : pageCard(input);
  const svg = await satori(node as never, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return Buffer.from(png);
}
