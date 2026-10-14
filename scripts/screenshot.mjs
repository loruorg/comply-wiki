/**
 * Batched screenshot pass over the built site.
 * Run `npm run build && npx astro preview --port 4321` first, then `node scripts/screenshot.mjs`.
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = process.env.SHOT_DIR ?? './.shots';
const BASE = process.env.SHOT_BASE ?? 'http://localhost:4321';

mkdirSync(OUT, { recursive: true });

const routes = [
  ['home', '/'],
  ['soc2', '/soc-2'],
  ['compare', '/compare'],
  ['section', '/attestations'],
];

const viewports = [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
];

const browser = await chromium.launch();

for (const [vname, width, height] of viewports) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const [pname, path] of routes) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${pname}-${vname}-fold.png` });
    await page.screenshot({ path: `${OUT}/${pname}-${vname}-full.png`, fullPage: true });
  }
  await ctx.close();
}

// The signature interaction: punching two items on the SOC 2 checklist.
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto(`${BASE}/soc-2`, { waitUntil: 'networkidle' });
await page.locator('#access-control').scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
const rows = page.locator('#access-control .punch-row');
await rows.nth(0).click();
await rows.nth(1).click();
await page.waitForTimeout(700);
await page.screenshot({ path: `${OUT}/soc2-desktop-punched.png` });
await ctx.close();

await browser.close();
console.log(`screenshots written to ${OUT}`);
