/**
 * Checks src/data/crosswalk.ts against the framework files without a build.
 *
 *   node scripts/validate-crosswalk.mjs
 */
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { CONTROLS, FAMILY_LABEL } from '../src/data/crosswalk.ts';

const dir = fileURLToPath(new URL('../src/data/frameworks/', import.meta.url));
const fw = new Map();
for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'index.ts')) {
  const f = (await import(pathToFileURL(join(dir, file)).href)).default;
  const items = new Set([...f.procedures, ...(f.nonNormal ?? [])].flatMap((p) => p.items.map((i) => i.id)));
  fw.set(f.slug, items);
}

const bad = [];
const ids = new Set();
for (const c of CONTROLS) {
  if (ids.has(c.id)) bad.push(`${c.id}: duplicate id`);
  ids.add(c.id);
  if (!/^[a-z0-9-]+$/.test(c.id)) bad.push(`${c.id}: id is not kebab-case`);
  if (!FAMILY_LABEL[c.family]) bad.push(`${c.id}: unknown family ${c.family}`);
  if (c.label.length > 40) bad.push(`${c.id}: label over 40 characters`);
  if (c.maps.length < 2) bad.push(`${c.id}: maps to fewer than two frameworks`);
  for (const s of [c.label, c.gloss, ...c.maps.map((m) => m.cite)]) if (/—/.test(s)) bad.push(`${c.id}: em dash`);
  const seen = new Set();
  for (const m of c.maps) {
    if (!fw.has(m.slug)) bad.push(`${c.id}: unknown framework ${m.slug}`);
    else if (m.item && !fw.get(m.slug).has(m.item)) bad.push(`${c.id}: ${m.slug} has no item ${m.item}`);
    if (seen.has(m.slug)) bad.push(`${c.id}: ${m.slug} mapped twice`);
    seen.add(m.slug);
  }
}

const cells = CONTROLS.reduce((n, c) => n + c.maps.length, 0);
console.log(`${CONTROLS.length} controls, ${cells} mappings, ${bad.length} problems`);
for (const b of bad) console.log(`  ${b}`);
process.exit(bad.length ? 1 : 0);
