/**
 * Drives every figure on the built site by keyboard and reports whether its
 * readout changed, plus any console error. Run against serve-dist.mjs.
 *
 *   node scripts/figure-check.mjs http://127.0.0.1:46102
 */
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://127.0.0.1:46102';
const cases = [
  ['/', ['ArrowRight', 'ArrowDown']],
  ['/attestations', ['Enter']],
  ['/privacy-law', ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp']],
  ['/sector-regimes', ['1', '3']],
  ['/frameworks', ['Shift+ArrowRight', 'Shift+ArrowRight']],
  ['/soc-2', ['ArrowUp', 'ArrowRight', 'ArrowRight']],
  ['/gdpr', ['End', 'Shift+ArrowRight']],
  ['/hipaa', ['End']],
  ['/ccpa', ['End']],
  ['/pci-dss', ['End']],
  ['/eu-ai-act', ['End']],
  ['/dora', ['End']],
  ['/fedramp', ['End']],
  ['/iso-27001', ['End']],
  ['/iso-27701', ['Enter']],
  ['/hitrust', ['Enter']],
  ['/nist-csf', ['ArrowRight', 'ArrowDown', 'ArrowDown']],
];
const b = await chromium.launch();
const errors = [];
const jobs = ['no-preference', 'reduce'].flatMap((motion) => cases.map(([path, keys]) => ({ motion, path, keys })));
/* Six pages at a time: each figure needs its own page in front, with focus. */
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let job; (job = jobs.shift()); ) {
      const { motion, path, keys } = job;
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: motion });
      const p = await ctx.newPage();
      p.on('console', (m) => m.type() === 'error' && errors.push(`${p.url()}: ${m.text()}`));
      p.on('pageerror', (e) => errors.push(`${p.url()}: ${e.message}`));
      await p.goto(base + path, { waitUntil: 'networkidle' });
      const stage = p.locator('.fig [data-stage]').first();
      await stage.scrollIntoViewIfNeeded();
      const before = await p.locator('.fig [data-readout]').first().textContent();
      await stage.focus();
      for (const k of keys) await p.keyboard.press(k);
      await p.waitForTimeout(1600);
      const after = await p.locator('.fig [data-readout]').first().textContent();
      console.log(`${motion.padEnd(13)} ${path.padEnd(16)} ${before === after ? 'UNCHANGED' : 'ok'}  ${before?.trim()}  ->  ${after?.trim()}`);
      await ctx.close();
    }
  }),
);
await b.close();
console.log(errors.length ? errors.join('\n') : 'no console errors');
