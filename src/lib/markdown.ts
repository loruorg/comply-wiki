import { CONTROLS, FAMILY_LABEL, type Family } from '@/data/crosswalk';
import { KEY_FACTS } from '@/data/facts';
import { FAQ } from '@/data/faq';
import { HOW_TAG, QUESTIONS } from '@/data/finder';
import { bySlug, frameworks, inSection } from '@/data/frameworks';
import { GUIDE_GROUPS } from '@/data/guides';
import { ASKED } from '@/data/questions';
import { SECTIONS, SECTION_ORDER, SPEC_LABELS, itemCount, type Framework, type Procedure, type SectionKey, type SpecKey } from '@/data/types';
import { copyPath } from '@/worker/similar';
import { isoDay, postPath, summary, type Post } from './blog';
import { specValue } from './ranges';
import { SITE, abs } from './site';
import { layout, span } from './schedule';
import { BOOK_DATES } from './timeline';

/** The address of a page's Markdown copy, which has no anchors. A path to a file stays as it is. */
export const copyUrl = (path: string): string => {
  const page = path.replace(/#.*$/, '');
  return abs(page.includes('.') ? path : copyPath(page));
};

/**
 * The authored prose fields carry a deliberately tiny HTML vocabulary: strong,
 * em, a, code, abbr. Converting them is therefore a fixed set of replacements
 * rather than a parser. Anything outside that vocabulary would be an authoring
 * mistake, so unknown tags are stripped rather than escaped, which keeps a stray
 * tag from leaking markup into a plain-text surface.
 */
export function htmlToMarkdown(html: string): string {
  return html
    .replace(/<a\s+href="([^"]*)"[^>]*>(.*?)<\/a>/gis, (_, href: string, text: string) => `[${text}](${href.startsWith('/') ? copyUrl(href) : href})`)
    .replace(/<(strong|b)>(.*?)<\/\1>/gis, '**$2**')
    .replace(/<(em|i)>(.*?)<\/\1>/gis, '_$2_')
    .replace(/<code>(.*?)<\/code>/gis, '`$1`')
    .replace(/<abbr[^>]*>(.*?)<\/abbr>/gis, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function procedureToMarkdown(proc: Procedure, lines: string[]): void {
  lines.push(`### ${proc.title}`, '');
  if (proc.intro) lines.push(htmlToMarkdown(proc.intro), '');

  for (const item of proc.items) {
    const cite = item.cite ? ` \`${item.cite}\`` : '';
    const sev = item.severity ? ` **[${item.severity.toUpperCase()}]**` : '';
    lines.push(`- [ ] **${item.item}** = ${item.response}${cite}${sev}`);
    if (item.detail) lines.push(`      ${htmlToMarkdown(item.detail)}`);
  }
  lines.push('');

  for (const c of proc.callouts ?? []) {
    lines.push(`> **${c.kind.toUpperCase()}${c.title ? `: ${c.title}` : ''}**`, '>', `> ${htmlToMarkdown(c.body)}`, '');
  }
}

/** The full page as markdown, for agents, LLMs, and anyone who prefers plain text. */
export function frameworkToMarkdown(f: Framework): string {
  const url = new URL(`/${f.slug}`, SITE.url).href;
  const l: string[] = [];

  l.push(`# ${f.designation}`, '', `${f.fullName}`, '');
  if (f.aka?.length) l.push(`Also called: ${f.aka.join(', ')}.`, '');
  l.push(
    `Source: ${url}`,
    `Section: [${SECTIONS[f.section].label}](${copyUrl(SECTIONS[f.section].slug)})`,
    `Checklist items: ${itemCount(f)}`,
    '',
    '---',
    '',
  );

  l.push('## Does this apply to you', '', `**Condition.** ${f.condition}`, '');
  if (f.notFor) l.push(`**Not for.** ${f.notFor}`, '');

  l.push('## At a glance', '');
  for (const row of f.spec) {
    l.push(`- **${SPEC_LABELS[row.key]}:** ${row.value}${row.note ? ` (${row.note})` : ''}`);
  }
  l.push('');

  l.push('## What it is', '');
  for (const p of f.whatItIs) l.push(htmlToMarkdown(p), '');

  l.push('### Key dates', '');
  for (const m of f.milestones) l.push(`- ${m.date}: ${m.label}${m.tentative ? ' (proposed)' : ''}`);
  l.push('');

  l.push('## Scope', '');
  for (const p of f.applicability.body) l.push(htmlToMarkdown(p), '');
  if (f.applicability.triggers?.length) {
    l.push('**In scope if any of these is true:**', '');
    for (const t of f.applicability.triggers) l.push(`- ${t}`);
    l.push('');
  }
  if (f.applicability.exemptions?.length) {
    l.push('**Carve-outs worth knowing:**', '');
    for (const t of f.applicability.exemptions) l.push(`- ${t}`);
    l.push('');
  }
  for (const c of f.applicability.callouts ?? []) {
    l.push(`> **${c.kind.toUpperCase()}${c.title ? `: ${c.title}` : ''}**`, '>', `> ${htmlToMarkdown(c.body)}`, '');
  }

  l.push('## Memory items', '');
  f.memoryItems.forEach((m, i) => l.push(`${i + 1}. ${m}`));
  l.push('');

  l.push('## The checklist', '');
  const { total } = layout(f.schedule.phases);
  l.push(`Road to the first result (${f.schedule.goal}): ${span(total[0], total[1])} for about twenty people from near zero.`, '');
  for (const p of f.schedule.phases) l.push(`- ${p.label}: ${span(p.weeks[0], p.weeks[1])}${p.alongside ? ', alongside the previous phase' : ''}`);
  l.push('');
  for (const proc of f.procedures) procedureToMarkdown(proc, l);

  if (f.nonNormal?.length) {
    l.push('## If it goes wrong', '');
    for (const proc of f.nonNormal) procedureToMarkdown(proc, l);
  }

  l.push('## What it costs', '');
  for (const p of f.cost.body) l.push(htmlToMarkdown(p), '');
  for (const line of f.cost.lines) {
    l.push(`- **${line.label}:** ${line.value}${line.note ? ` (${line.note})` : ''}`);
  }
  l.push('');

  l.push('## What gets flagged', '');
  for (const item of f.commonFailures) {
    l.push(`### ${item.title}`, '', htmlToMarkdown(item.body), '');
  }

  l.push('## Questions', '');
  for (const x of ASKED[f.slug] ?? []) l.push(`### ${x.q}`, '', x.a, '');

  l.push('## Sources', '');
  for (const s of f.sources) {
    l.push(`- [${s.label}](${s.url})${s.primary ? ' (primary)' : ''}`);
  }
  l.push(
    '',
    '---',
    '',
    `The rules, dates and penalties trace to those sources. Costs and hours are market ranges for about twenty people starting near zero. This is a reference, not legal advice: whether a framework binds you turns on facts about your company that a page cannot know.`,
    '',
    `More from ${SITE.name}, free: [all frameworks compared](${copyUrl('/compare')}), [controls that several frameworks share](${copyUrl('/crosswalk')}), [dates ahead](${copyUrl('/deadlines')}), [the main pages](${abs('/llms.txt')}).`,
    '',
  );

  return l.join('\n');
}

const table = (rows: string[][]): string => {
  const print = (row: string[]) => `| ${row.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`;
  const [head = [], ...body] = rows;
  return [print(head), `|${' --- |'.repeat(head.length)}`, ...body.map(print)].join('\n');
};
const document = (title: string, path: string, ...parts: string[]): string => `${[`# ${title}`, `Source: ${abs(path)}`, ...parts].join('\n\n')}\n`;
const link = (f: Framework): string => `[${f.designation}](${copyUrl(`/${f.slug}`)})`;
const frameworkRow = (f: Framework): string => `- ${link(f)}: ${f.condition} ${itemCount(f)} checklist items.`;

export const keyFactsToMarkdown = (): string => KEY_FACTS.map(({ label, text }) => `- ${label}: ${text}`).join('\n');

export function indexToMarkdown(): string {
  return document(
    `${SITE.name}: ${SITE.title.charAt(0).toLowerCase()}${SITE.title.slice(1)}`,
    '/',
    '## Key facts',
    keyFactsToMarkdown(),
    '## Which frameworks are yours',
    table([['If this is true of your company', 'Read'], ...QUESTIONS.map((q) => [q.text, q.finds.map(({ slug, how }) => `${link(bySlug.get(slug)!)} (${HOW_TAG[how].toLowerCase()})`).join(', ')])]),
    ...SECTION_ORDER.flatMap((key) => [`## ${SECTIONS[key].label}`, SECTIONS[key].gloss, inSection(key).map(frameworkRow).join('\n')]),
    '## Other pages',
    [
      `- [Compare](${copyUrl('/compare')}): the same facts for every framework, in one table.`,
      `- [Crosswalk](${copyUrl('/crosswalk')}): ${CONTROLS.length} controls that several frameworks ask for, with the clause each one cites.`,
      `- [Dates ahead](${copyUrl('/deadlines')}): the dates from all framework pages.`,
      `- [Integrations](${copyUrl('/integrations')}): an MCP server for AI assistants, a CI check, spreadsheets and calendars.`,
      `- [Blog](${copyUrl('/blog')}): articles on single questions.`,
      `- [How this is maintained](${copyUrl('/about')}): sources, limits and corrections.`,
    ].join('\n'),
    '## Questions',
    ...FAQ.flatMap((q) => [`### ${q.question}`, q.answer + (q.link && !q.link.href.startsWith('#') ? ` [${q.link.label}](${copyUrl(q.link.href)}).` : '')]),
  );
}

export function sectionToMarkdown(key: SectionKey): string {
  const s = SECTIONS[key];
  return document(
    s.title,
    s.slug,
    s.blurb,
    inSection(key).map(frameworkRow).join('\n'),
    '## Compared',
    factsTable(inSection(key)),
    '## The other sections',
    SECTION_ORDER.filter((k) => k !== key).map((k) => `- [${SECTIONS[k].label}](${copyUrl(SECTIONS[k].slug)}): ${SECTIONS[k].gloss}`).join('\n'),
  );
}

/** One row for each fact and one column for each framework. The note is with the value, because it can say when the value holds. */
function factsTable(list: Framework[]): string {
  const keys = Object.keys(SPEC_LABELS) as SpecKey[];
  const fact = (f: Framework, key: SpecKey): string => [`**${specValue(f, key)}**`, f.spec.find((row) => row.key === key)?.note].filter(Boolean).join(' ');
  return table([['Fact', ...list.map(link)], ...keys.map((key) => [SPEC_LABELS[key], ...list.map((f) => fact(f, key))])]);
}

export function compareToMarkdown(): string {
  return document(
    `All ${frameworks.length} frameworks compared`,
    '/compare',
    'Costs and times are ranges for about twenty people starting near zero. A second framework costs less, because the evidence you already collect counts toward both.',
    ...SECTION_ORDER.flatMap((key) => [`## ${SECTIONS[key].label}`, factsTable(inSection(key))]),
    ...GUIDE_GROUPS.filter((g) => g.hub.path === '/compare').flatMap((g) => [
      '## Two at a time',
      g.pages.map((p) => `- [${p.name}](${copyUrl(p.path)}): ${p.description}`).join('\n'),
    ]),
  );
}

export function crosswalkToMarkdown(): string {
  const itemOf = (slug: string, id: string | undefined): string => {
    const f = bySlug.get(slug)!;
    const item = [...f.procedures, ...(f.nonNormal ?? [])].flatMap((p) => p.items).find((i) => i.id === id);
    return item ? `: ${item.item}` : '';
  };
  return document(
    `Crosswalk: ${CONTROLS.length} shared controls`,
    '/crosswalk',
    "Each control is work that more than one framework asks for. Under it are the frameworks, the clause that each one cites, and the item on that framework's checklist that carries it. Build first the controls that most of your frameworks cite. When a framework is not listed, we have no clause to cite for it. The framework can still cover the work, and an auditor can still ask.",
    ...(Object.keys(FAMILY_LABEL) as Family[]).flatMap((family) => [
      `## ${FAMILY_LABEL[family]}`,
      ...CONTROLS.filter((c) => c.family === family).flatMap((c) => [
        `### ${c.label}`,
        c.gloss,
        c.maps.map((m) => `- ${link(bySlug.get(m.slug)!)} \`${m.cite}\`${itemOf(m.slug, m.item)}`).join('\n'),
      ]),
    ]),
    'Check the primary source on each framework page before you rely on a mapping in an audit.',
  );
}

/** All posts in one list: the HTML index has them on several pages. */
export function blogToMarkdown(posts: Post[]): string {
  return document(
    'Blog',
    '/blog',
    `${posts.length} articles on the compliance work SaaS companies get asked for, newest first.`,
    posts.map((p) => `- [${p.data.title}](${copyUrl(postPath(p.id))}) (${isoDay(p.data.publishDate)}): ${summary(p)}`).join('\n'),
  );
}

export function deadlinesToMarkdown(): string {
  return document(
    'Compliance dates',
    '/deadlines',
    `All ${BOOK_DATES.length} dates from the framework pages, the latest first. "Proposed" is not yet fixed in law or a published standard. Calendar feed: ${abs('/deadlines.ics')}`,
    table([
      ['Date', 'Framework', 'What happens'],
      ...[...BOOK_DATES].reverse().map((d) => [d.date, link(bySlug.get(d.slug)!), d.label + (d.tentative ? ' (proposed)' : '')]),
    ]),
  );
}

/**
 * A prompt the visitor pastes into their own coding agent. Deliberately carries
 * the checklist inline rather than only a URL, because the agent may have no
 * network access, but keeps per-item detail out so the payload stays pasteable.
 * The markdown URL is included for the agent that can fetch it.
 */
export function frameworkToPrompt(f: Framework): string {
  const mdUrl = new URL(`/${f.slug}.md`, SITE.url).href;
  const l: string[] = [];

  l.push(
    `I need to get our SaaS product ready for ${f.designation} (${f.fullName}).`,
    '',
    `This applies to us because: ${f.condition}`,
    '',
    'Below is the complete checklist. Work through it against our actual codebase and infrastructure. For each item tell me one of: ALREADY SATISFIED (and where the evidence is), PARTIALLY SATISFIED (and what is missing), or NOT SATISFIED (and what specifically to build or document).',
    '',
    'Do not guess. If you cannot determine something from the repository, say so and tell me exactly what to check.',
    '',
    `Full detail for every item, including citations: ${mdUrl}`,
    '',
    '---',
    '',
  );

  const emit = (procs: typeof f.procedures, heading: string) => {
    if (!procs?.length) return;
    l.push(`## ${heading}`, '');
    for (const proc of procs) {
      l.push(`### ${proc.title}`, '');
      for (const item of proc.items) {
        const cite = item.cite ? ` [${item.cite}]` : '';
        l.push(`- [ ] ${item.item} = ${item.response}${cite}`);
      }
      l.push('');
    }
  };

  emit(f.procedures, 'Checklist');
  if (f.nonNormal?.length) emit(f.nonNormal, 'If it goes wrong');

  l.push(
    '---',
    '',
    'When you have been through it, give me:',
    '',
    '1. A prioritised list of gaps, worst first, with a rough effort estimate for each.',
    '2. Anything you found that is a security problem regardless of this framework.',
    '3. The items you could not assess from the repository alone, and what I need to give you.',
    '',
    `For reference, the realistic cost of this framework for a company of about twenty people is ${
      f.spec.find((s) => s.key === 'externalCost')?.value ?? 'documented on the page'
    } in external spend and ${
      f.spec.find((s) => s.key === 'internalEffort')?.value ?? 'documented on the page'
    } of internal time.`,
    '',
  );

  return l.join('\n');
}
