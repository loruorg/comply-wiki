import type { APIRoute } from 'astro';
import { CONTROLS } from '@/data/crosswalk';
import { frameworks, inSection } from '@/data/frameworks';
import { GUIDE_GROUPS } from '@/data/guides';
import { SECTIONS, SECTION_ORDER, itemCount } from '@/data/types';
import { copyUrl, keyFactsToMarkdown } from '@/lib/markdown';
import { SITE, abs } from '@/lib/site';

/**
 * /llms.txt: what the site is and where the Markdown copy of each main page is. Derived from the
 * registry, so it can never list a framework the site does not have.
 */
/** A longer group is only on the copy of its hub, so this file stays short enough to read at once. */
const GROUP_LIMIT = 15;

export const GET: APIRoute = () => {
  const example = frameworks[0]!;
  const text = [
    `# ${SITE.name}`,
    `> ${SITE.description}`,
    '## Key facts',
    keyFactsToMarkdown(),
    '## How to read it',
    [
      `- Each page has a Markdown copy at its address plus .md: \`curl ${copyUrl(`/${example.slug}`)}\`. A request with \`Accept: text/markdown\` gets the copy too. The index is at ${copyUrl('/')}.`,
      '- Each framework page has, in this order: when it applies, nine facts, what it is and its dates, scope, the points to know first, the checklist, what to do when something goes wrong, costs, what assessors flag, and sources.',
      '- A checklist item is `- [ ] **what must exist** = the state it must be in`, with the clause it comes from. **[WARNING]** is legal or financial exposure, **[CAUTION]** an expensive mistake, **[NOTE]** a clarification.',
      '- Costs and times are ranges for a company of about twenty people that starts near zero. Where a rule is unsettled, the page says so.',
      `- To check a repository against a framework, go through the items of its copy. Say for each one if it is satisfied and where the evidence is, or what is missing. Do not guess. To choose a framework, use the table in ${copyUrl('/')}.`,
      `- Quote a page with a link to it. The rest is in the [terms](${copyUrl('/terms')}).`,
    ].join('\n'),
    ...SECTION_ORDER.flatMap((key) => [
      `## ${SECTIONS[key].label}`,
      SECTIONS[key].gloss,
      inSection(key)
        .map((f) => `- [${f.designation}](${copyUrl(`/${f.slug}`)}): ${f.condition} ${itemCount(f)} checklist items.`)
        .join('\n'),
    ]),
    '## Across frameworks',
    [
      `- [Compare](${copyUrl('/compare')}): the nine facts of all ${frameworks.length} frameworks in tables.`,
      `- [Crosswalk](${copyUrl('/crosswalk')}): ${CONTROLS.length} controls that several frameworks ask for, with the clause each one cites.`,
      `- [Dates](${copyUrl('/deadlines')}): each date from the framework pages.`,
      `- [Blog](${copyUrl('/blog')}): all articles, each on one question.`,
    ].join('\n'),
    '## Guides',
    GUIDE_GROUPS.map(({ label, hub, pages }) => {
      const list = pages.length <= GROUP_LIMIT ? ` ${pages.map((p) => `[${p.name}](${copyUrl(p.path)})`).join(', ')}.` : ` ${pages.length} pages.`;
      return `- [${label}](${copyUrl(hub.path)}): ${hub.description}${pages.length > 0 ? list : ''}`;
    }).join('\n'),
    '## MCP server',
    `${abs('/mcp')} (Streamable HTTP, read only, no key) has the frameworks, the checklists, the shared controls and the dates as tools. Claude Code: \`claude mcp add --transport http comply-wiki ${abs('/mcp')}\`. Codex: \`codex mcp add comply-wiki --url ${abs('/mcp')}\`. Other clients: ${copyUrl('/integrations/mcp')}. A CI check, spreadsheets and calendars: ${copyUrl('/integrations')}`,
    '## Data files',
    [
      `- JSON: ${abs('/api/frameworks.json')} lists the frameworks with the addresses of their files. One framework with its checklist: ${abs(`/api/${example.slug}.json`)}. Shared controls: ${abs('/api/crosswalk.json')}. Dates: ${abs('/api/deadlines.json')}. No key. Each checklist item has an id here, and \`kind\` tells the standing work from what to do in an incident.`,
      `- Checklists to work in, with columns for status, owner and evidence: ${abs(`/${example.slug}-checklist.csv`)} or .xlsx.`,
      `- Calendar feed of one framework: ${abs(`/${example.slug}.ics`)}. All dates: ${abs('/deadlines.ics')}`,
    ].join('\n'),
    '## About the site',
    [
      `- [How it is maintained](${copyUrl('/about')}): sources, limits, corrections.`,
      `- [Privacy](${copyUrl('/privacy')}): what the site receives when you visit it, and your rights.`,
      `- [Terms](${copyUrl('/terms')}): what you may do with the content.`,
    ].join('\n'),
    '',
  ].join('\n\n');

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
