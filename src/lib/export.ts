import { frameworks, codeOf } from '@/data/frameworks';
import { SECTIONS, SPEC_LABELS, itemCount, type Callout, type ChecklistItem, type Framework, type Procedure } from '@/data/types';
import { CONTROLS, FAMILY_LABEL } from '@/data/crosswalk';
import { BOOK_DATES } from './timeline';
import { htmlToMarkdown } from './markdown';
import { layout } from './schedule';
import { SITE, abs } from './site';

/**
 * The registry as data: the JSON under /api/ and the rows of the CSV and XLSX
 * files. The integrations read these files, so a field may be added but never
 * renamed or removed.
 */

/** Where the files of a framework live. Pages link to these instead of building the paths. */
export const filesOf = (slug: string) => ({
  json: `/api/${slug}.json`,
  csv: `/${slug}-checklist.csv`,
  xlsx: `/${slug}-checklist.xlsx`,
  markdown: `/${slug}.md`,
  calendar: `/${slug}.ics`,
});

const envelope = (path: string) => ({
  source: abs(path),
  revision: SITE.revision,
  terms: abs('/terms'),
  notice: 'A reference, not legal advice. Costs and timelines are ranges for a company of about twenty people.',
});

const itemUrl = (f: Framework, item: ChecklistItem) => `${abs(`/${f.slug}`)}#${f.slug}--${item.id}`;

function summary(f: Framework) {
  const files = filesOf(f.slug);
  return {
    slug: f.slug,
    code: codeOf(f),
    designation: f.designation,
    fullName: f.fullName,
    section: SECTIONS[f.section].label,
    condition: f.condition,
    itemCount: itemCount(f),
    incidentItemCount: (f.nonNormal ?? []).reduce((n, p) => n + p.items.length, 0),
    url: abs(`/${f.slug}`),
    json: abs(files.json),
    markdown: abs(files.markdown),
    csv: abs(files.csv),
    xlsx: abs(files.xlsx),
    calendar: abs(files.calendar),
  };
}

const notes = (callouts: Callout[] = []) => callouts.map((c) => ({ kind: c.kind, ...(c.title ? { title: c.title } : {}), body: htmlToMarkdown(c.body) }));

const procedure = (f: Framework, kind: 'checklist' | 'incident') => (p: Procedure) => ({
  id: p.id,
  title: p.title,
  kind,
  ...(p.intro ? { intro: htmlToMarkdown(p.intro) } : {}),
  items: p.items.map((i) => ({
    id: i.id,
    item: i.item,
    response: i.response,
    ...(i.cite ? { cite: i.cite } : {}),
    ...(i.severity ? { severity: i.severity } : {}),
    ...(i.detail ? { detail: htmlToMarkdown(i.detail) } : {}),
    url: itemUrl(f, i),
  })),
  notes: notes(p.callouts),
});

export const frameworkList = () => ({ ...envelope('/'), frameworks: frameworks.map(summary) });

export function frameworkData(f: Framework) {
  const { total } = layout(f.schedule.phases);
  return {
    ...envelope(`/${f.slug}`),
    ...summary(f),
    aka: f.aka ?? [],
    ...(f.notFor ? { notFor: f.notFor } : {}),
    triggers: f.applicability.triggers ?? [],
    exemptions: f.applicability.exemptions ?? [],
    scopeNotes: notes(f.applicability.callouts),
    facts: f.spec.map((s) => ({ key: s.key, label: SPEC_LABELS[s.key], value: s.value, ...(s.note ? { note: s.note } : {}) })),
    dates: f.milestones.map((m) => ({ date: m.date, label: m.label, tentative: !!m.tentative })),
    schedule: { goal: f.schedule.goal, weeks: total, phases: f.schedule.phases.map((p) => ({ ...p, alongside: !!p.alongside })) },
    memoryItems: f.memoryItems,
    procedures: [...f.procedures.map(procedure(f, 'checklist')), ...(f.nonNormal ?? []).map(procedure(f, 'incident'))],
    sources: f.sources,
  };
}

export const crosswalkData = () => ({
  ...envelope('/crosswalk'),
  about:
    'A framework that is not listed for a control has no clause to cite for it. It can still cover the work, and an auditor can still ask. `item` is the id of the checklist item that carries the control, when one does.',
  controls: CONTROLS.map((c) => ({ id: c.id, label: c.label, family: FAMILY_LABEL[c.family], gloss: c.gloss, frameworks: c.maps })),
});

export const deadlineData = () => ({
  ...envelope('/deadlines'),
  dates: BOOK_DATES.map((d) => ({ date: d.date, label: d.label, tentative: d.tentative, slug: d.slug, designation: d.designation, url: abs(`/${d.slug}`) })),
});

export const json = (data: unknown) => new Response(`${JSON.stringify(data, null, 1)}\n`, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });

/** The columns of the CSV and XLSX files. The empty ones are for the reader to fill in. */
export const COLUMNS = ['Section', 'Kind', 'Item', 'Required state', 'Status', 'Owner', 'Due date', 'Evidence', 'Citation', 'Severity', 'Detail', 'Link', 'ID'] as const;
export const STATUSES = ['Not started', 'In progress', 'Done', 'Not applicable'] as const;

const plain = (html: string) => htmlToMarkdown(html).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)').replace(/\*\*|`|(?<!\w)_|_(?!\w)/g, '');

export function checklistRows(f: Framework): string[][] {
  const sections = [...f.procedures.map((p) => ({ p, kind: 'Checklist' })), ...(f.nonNormal ?? []).map((p) => ({ p, kind: 'Incident' }))];
  return sections.flatMap(({ p, kind }) =>
    p.items.map((i) => [
      p.title,
      kind,
      i.item,
      i.response,
      STATUSES[0],
      '',
      '',
      '',
      i.cite ?? '',
      i.severity ? i.severity[0]!.toUpperCase() + i.severity.slice(1) : '',
      i.detail ? plain(i.detail) : '',
      itemUrl(f, i),
      i.id,
    ]),
  );
}

const cell = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
/** RFC 4180, with the byte order mark that makes Excel read UTF-8. */
export const toCsv = (rows: string[][]) => `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
export const checklistCsv = (f: Framework) => toCsv([[...COLUMNS], ...checklistRows(f)]);
