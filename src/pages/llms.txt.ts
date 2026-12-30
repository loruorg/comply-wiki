import type { APIRoute } from 'astro';
import { frameworks, inSection } from '@/data/frameworks';
import { SECTIONS, SECTION_ORDER, SPEC_LABELS, itemCount } from '@/data/types';
import { SITE } from '@/lib/site';
import { numberWord } from '@/lib/text';
import { CONTROLS } from '@/data/crosswalk';

/**
 * /llms.txt, the convention for telling a language model what a site contains
 * and where the machine-readable version of each page lives. Derived from the
 * registry, so it can never list a framework the site does not have.
 */
export const GET: APIRoute = () => {
  const total = frameworks.reduce((n, f) => n + itemCount(f), 0);
  const specWord = numberWord(Object.keys(SPEC_LABELS).length);
  const l: string[] = [];

  l.push(
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `${frameworks.length} frameworks, ${total} checklist items. Every framework page has the same structure: a condition statement saying whether it applies to you, the same ${specWord} comparable facts, what it is with its key dates, scope, memory items, the phases to a first result, the full checklist, what to do when something goes wrong, costs, what assessors flag, and primary sources.`,
    '',
    'Every framework page has a markdown twin at the same path with a .md suffix, generated from the same source as the HTML. Other pages are HTML only, except the calendar feed.',
    '',
    'Every substantive claim traces to a statute, standards body, or enforcing agency. Costs and timelines are ranges for a company of about twenty people. Where a rule is unsettled, the page says so.',
    '',
    'This is a reference, not legal advice.',
    '',
  );

  for (const key of SECTION_ORDER) {
    const members = inSection(key);
    if (members.length === 0) continue;
    l.push(`## ${SECTIONS[key].label}`, '', `${SECTIONS[key].gloss}`, '');
    for (const f of members) {
      l.push(
        `- [${f.designation}](${new URL(`/${f.slug}.md`, SITE.url).href}): ${f.condition} (${itemCount(f)} checklist items)`,
      );
    }
    l.push('');
  }

  l.push(
    '## Other pages',
    '',
    `- [Index](${SITE.url}): every framework, filed by tab.`,
    `- [Compare](${new URL('/compare', SITE.url).href}): all ${frameworks.length} frameworks on the same ${specWord} facts, side by side.`,
    `- [Crosswalk](${new URL('/crosswalk', SITE.url).href}): ${CONTROLS.length} controls that several frameworks require, each mapped to the clause every framework cites.`,
    `- [Dates ahead](${new URL('/deadlines', SITE.url).href}): every dated event from the framework pages, soonest first. Calendar feed: ${new URL('/deadlines.ics', SITE.url).href}`,
    `- [How this is maintained](${new URL('/about', SITE.url).href}): sourcing policy and limits.`,
    `- [Privacy](${new URL('/privacy', SITE.url).href}): what the site receives when you visit it, and your rights.`,
    `- [Terms](${new URL('/terms', SITE.url).href}): what you may do with the content.`,
    '',
  );

  return new Response(l.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
};
