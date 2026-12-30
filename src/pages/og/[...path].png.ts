import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg, type OgCard } from '@/lib/og';
import { frameworks, inSection, codeOf } from '@/data/frameworks';
import { SECTIONS, SECTION_ORDER, itemCount } from '@/data/types';
import { SITE } from '@/lib/site';
import { capitalise, numberWord, plural } from '@/lib/text';
import { specValue } from '@/lib/ranges';
import { CONTROLS } from '@/data/crosswalk';
import { BOOK_DATES } from '@/lib/timeline';
import { GUIDES } from '@/data/guides';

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
      path: 'crosswalk',
      card: {
        kind: 'page',
        title: 'Build once',
        subtitle: `${CONTROLS.length} controls that several frameworks demand, each mapped to the clause it cites. Choose yours and see the duplicate work you avoid.`,
        foot: `${CONTROLS.length} controls · ${CONTROLS.reduce((n, c) => n + c.maps.length, 0)} citations`,
        url: `${host}/crosswalk`,
        tabs: SECTION_ORDER.map((s) => ({ section: s, count: inSection(s).length })),
      },
    },
    {
      path: 'deadlines',
      card: {
        kind: 'page',
        title: 'Dates ahead',
        subtitle: 'Every compliance date from every framework page on one board and one ruler. Subscribe as a calendar.',
        foot: `${BOOK_DATES.length} dates · ${frameworks.length} frameworks`,
        url: `${host}/deadlines`,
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
    {
      path: 'privacy',
      card: {
        kind: 'page',
        title: 'Privacy',
        subtitle: 'No accounts, cookies or ads. Checklist progress stays in your browser.',
        foot: SITE.corrections,
        url: `${host}/privacy`,
      },
    },
    {
      path: 'terms',
      card: {
        kind: 'page',
        title: 'Terms',
        subtitle: 'A reference, not legal advice. What you may copy, how agents may read it, and the limits of our liability.',
        foot: SITE.corrections,
        url: `${host}/terms`,
      },
    },
  ];

  for (const g of GUIDES) {
    cards.push({
      path: g.path.slice(1),
      card: { kind: 'page', title: g.name, subtitle: g.description, foot: 'Free · ungated · sourced', url: `${host}${g.path}` },
    });
  }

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
        foot: `${itemCount(f)} checklist items · ${f.sources.length} sources`,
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
