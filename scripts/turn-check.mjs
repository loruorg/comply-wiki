/**
 * Clicks through page turns in a real browser and reports view transition
 * errors (a duplicate name aborts the transition). With --frames, saves
 * frames from the middle of each turn to .shots/turns/.
 *
 *   node scripts/turn-check.mjs [base] [--frames]
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:46102';
const frames = process.argv.includes('--frames');
const hops = [
  ['/', 'a[href="/soc-2"]'],
  ['/soc-2', '.thumb-tab[href="/attestations"]'],
  ['/attestations', 'a.ix-link[href="/iso-27001"]'],
  ['/iso-27001', '.thumb-tab[href="/privacy-law"]'],
  ['/privacy-law', '.thumb-tab[href="/"]'],
  ['/', '.thumb-tab[href="/compare"]'],
  ['/compare', '.thumb-tab[href="/sector-regimes"]'],
];
if (frames) mkdirSync('.shots/turns', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${page.url()}: ${m.text()}`));
page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));

let n = 0;
for (const [from, sel] of hops) {
  await page.goto(base + from, { waitUntil: 'networkidle' });
  await page.locator(sel).first().click({ noWaitAfter: true });
  if (frames) {
    for (const t of [90, 220, 380]) {
      await page.waitForTimeout(t === 90 ? 90 : t - (t === 220 ? 90 : 220));
      await page.screenshot({ path: `.shots/turns/${String(++n).padStart(2, '0')}-${from.slice(1) || 'index'}-${t}.png` }).catch(() => {});
    }
  }
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(700);
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'turns: no errors');
process.exit(errors.length ? 1 : 0);
