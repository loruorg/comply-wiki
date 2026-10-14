/**
 * Checks framework data files without a build.
 *
 *   node scripts/validate-data.mjs            all frameworks
 *   node scripts/validate-data.mjs gdpr ccpa  some
 *
 * Exits 1 on any problem. Also prints word counts per part, so cuts to the
 * copy can be measured.
 */
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { monthsRange, costRange } from '../src/lib/ranges.ts';
import { layout, scheduleProblems, milestoneProblems, span } from '../src/lib/schedule.ts';

const dir = fileURLToPath(new URL('../src/data/frameworks/', import.meta.url));
const want = process.argv.slice(2);
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.ts') && f !== 'index.ts')
  .filter((f) => !want.length || want.includes(f.replace(/\.ts$/, '')));

const ALLOWED = new Set(['a', 'em', 'strong', 'code', 'abbr']);
const words = (s = '') => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const sum = (xs) => xs.reduce((n, x) => n + x, 0);

let failed = 0;
let grand = 0;

for (const file of files) {
  const f = (await import(pathToFileURL(join(dir, file)).href)).default;
  const bad = [];
  const strings = [];
  (function walk(v, path) {
    if (typeof v === 'string') strings.push([path, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  })(f, '');

  for (const [path, s] of strings) {
    if (s.includes('—')) bad.push(`em dash in ${path}`);
    for (const m of s.matchAll(/<\/?([a-z0-9]+)/gi)) if (!ALLOWED.has(m[1].toLowerCase())) bad.push(`tag <${m[1]}> in ${path}`);
  }

  for (const k of ['slug', 'section', 'designation', 'fullName', 'condition', 'reviewed']) if (!f[k]) bad.push(`missing ${k}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.reviewed ?? '')) bad.push('reviewed is not YYYY-MM-DD');
  if ((f.memoryItems ?? []).length < 3 || f.memoryItems.length > 6) bad.push(`${f.memoryItems?.length} memory items; use 3 to 6`);

  const procs = [...(f.procedures ?? []), ...(f.nonNormal ?? [])];
  const procIds = procs.map((p) => p.id);
  const itemIds = procs.flatMap((p) => p.items.map((i) => i.id));
  for (const ids of [procIds, itemIds]) {
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    if (dup.length) bad.push(`duplicate ids: ${[...new Set(dup)].join(', ')}`);
  }

  const spec = (k) => f.spec?.find((r) => r.key === k)?.value ?? '';
  let months;
  try {
    months = monthsRange(spec('timeToFirst'));
  } catch (e) {
    bad.push(e.message);
  }
  try {
    costRange(spec('externalCost'));
  } catch (e) {
    bad.push(e.message);
  }

  if (!Array.isArray(f.milestones)) bad.push('missing milestones');
  else bad.push(...milestoneProblems(f.milestones));

  if (!f.schedule?.phases) bad.push('missing schedule');
  else {
    if (!f.schedule.goal) bad.push('schedule has no goal');
    if (months) bad.push(...scheduleProblems(f.schedule.phases, months, procIds));
  }

  const parts = {
    head: words(f.condition) + words(f.notFor) + sum(f.spec.map((r) => words(r.value) + words(r.note))),
    whatItIs: sum(f.whatItIs.map(words)),
    applies:
      sum(f.applicability.body.map(words)) +
      sum((f.applicability.triggers ?? []).map(words)) +
      sum((f.applicability.exemptions ?? []).map(words)) +
      sum((f.applicability.callouts ?? []).map((c) => words(c.title) + words(c.body))),
    memory: sum(f.memoryItems.map(words)),
    checklist: sum(
      procs.map(
        (p) =>
          words(p.title) +
          words(p.intro) +
          sum(p.items.map((i) => words(i.item) + words(i.response) + words(i.detail))) +
          sum((p.callouts ?? []).map((c) => words(c.title) + words(c.body))),
      ),
    ),
    cost: sum(f.cost.body.map(words)) + sum(f.cost.lines.map((l) => words(l.label) + words(l.value) + words(l.note))),
    failures: sum(f.commonFailures.map((c) => words(c.title) + words(c.body))),
  };
  const total = sum(Object.values(parts));
  grand += total;

  const sched = f.schedule?.phases ? layout(f.schedule.phases).total : null;
  console.log(
    `${bad.length ? 'FAIL' : 'ok  '} ${f.slug.padEnd(10)} ${String(total).padStart(5)} words  ` +
      Object.entries(parts)
        .map(([k, v]) => `${k} ${v}`)
        .join(' · ') +
      (sched ? `  | schedule ${span(sched[0], sched[1])} vs "${spec('timeToFirst')}"` : ''),
  );
  for (const b of bad) console.log(`       ${b}`);
  if (bad.length) failed++;
}

console.log(`${files.length} files, ${grand} words, ${failed} failing`);
process.exit(failed ? 1 : 0);
