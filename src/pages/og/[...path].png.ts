import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg, type OgCard } from '@/lib/og';
import { frameworks, inSection, codeOf } from '@/data/frameworks';
import { SECTIONS, SECTION_ORDER, itemCount } from '@/data/types';
import { SITE, stampDate } from '@/lib/site';
import { capitalise, numberWord, plural } from '@/lib/text';
import { specValue } from '@/lib/ranges';

export const getStaticPaths: GetStaticPaths = () => {
  const total = frameworks.reduce((n, f) => n + itemCount(f), 0);
  const host = SITE.url.replace(/^https?:\/\//, '');

  const cards: { path: string; card: OgCard }[] = [
    {
      path: 'index',
      card: {
        kind: 'page',
        title: 'Compliance quick reference handbook',
        subtitle: `${capitalise(numberWord(frameworks.length))} ${plural(frameworks.length, 'framework')} SaaS companies get asked for, each laid out the same way. Free and ungated.`,
        foot: `${frameworks.length} frameworks · ${total} checklist items`,
        url: host,
        tabs: SECTION_ORDER.map((s) => ({ section: s, count: inSection(s).length })),
      },
    },
    {
      path: 'compare',
      card: {
        kind: 'page',
        title: `Compare all ${frameworks.length}`,
        subtitle: 'What makes each binding, whether you can be certified, time to first result, and what it costs, on one sheet.',
        foot: `${frameworks.length} frameworks · 9 facts each`,
        url: `${host}/compare`,
        tabs: SECTION_ORDER.map((s) => ({ section: s, count: inSection(s).length })),
      },
    },
    {
      path: 'about',
      card: {
        kind: 'page',
        title: 'How this is maintained',
        subtitle: 'Where every figure comes from, how pages are kept current, how to report an error, and what this site will not tell you.',
        foot: 'Free · ungated · sourced',
        url: `${host}/about`,
      },
    },
  ];

  for (const key of SECTION_ORDER) {
    const s = SECTIONS[key];
    const members = inSection(key);
    cards.push({
      path: s.slug.replace(/^\//, ''),
      card: {
        kind: 'section',
        section: key,
        title: s.title,
        gloss: s.gloss,
        members: members.map((f) => f.designation),
        foot: `${members.length} ${plural(members.length, 'framework')} · ${members.reduce((n, f) => n + itemCount(f), 0)} checklist items`,
        url: `${host}${s.slug}`,
      },
    });
  }

  for (const f of frameworks) {
    cards.push({
      path: f.slug,
      card: {
        kind: 'framework',
        section: f.section,
        code: codeOf(f),
        designation: f.designation,
        fullName: f.fullName,
        condition: f.condition,
        facts: [
          { k: 'Binding by', v: specValue(f, 'binds') },
          { k: 'First result', v: specValue(f, 'timeToFirst') },
          { k: 'Year one, cash', v: specValue(f, 'externalCost') },
        ],
        foot: `${itemCount(f)} checklist items · reviewed ${stampDate(f.reviewed)}`,
        url: `${host}/${f.slug}`,
      },
    });
  }

  return cards.map(({ path, card }) => ({ params: { path }, props: { card } }));
};

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg(props.card as OgCard);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
