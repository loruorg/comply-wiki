import { SECTIONS, SPEC_LABELS, itemCount, type Framework, type Procedure } from '@/data/types';
import { SITE } from './site';
import { layout, span } from './schedule';

/**
 * The authored prose fields carry a deliberately tiny HTML vocabulary: strong,
 * em, a, code, abbr. Converting them is therefore a fixed set of replacements
 * rather than a parser. Anything outside that vocabulary would be an authoring
 * mistake, so unknown tags are stripped rather than escaped, which keeps a stray
 * tag from leaking markup into a plain-text surface.
 */
export function htmlToMarkdown(html: string): string {
  return html
    .replace(/<a\s+href="([^"]*)"[^>]*>(.*?)<\/a>/gis, '[$2]($1)')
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
    `Section: ${SECTIONS[f.section].label}`,
    `Last reviewed: ${f.reviewed}`,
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

  l.push('## Sources', '');
  for (const s of f.sources) {
    l.push(`- [${s.label}](${s.url})${s.primary ? ' (primary)' : ''}`);
  }
  l.push(
    '',
    '---',
    '',
    `Every figure above was checked against those sources on ${f.reviewed}. This is a reference, not legal advice: whether a framework binds you turns on facts about your company that a page cannot know.`,
    '',
    `From ${SITE.name}. Free and ungated.`,
    '',
  );

  return l.join('\n');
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
