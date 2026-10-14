/**
 * Screenshot runner for design review.
 *
 *   node scripts/shoot.mjs jobs.json
 *
 * jobs.json is a list of { url, out, width?, height?, scale?, full?, selector?,
 * clip?: [x, y, w, h], wait?, motion?: 'reduce', js?: false, actions?: [...] }.
 * Actions: ["hover", selector], ["click", selector], ["key", key],
 * ["wait", ms], ["scroll", selector], ["eval", code], ["move", x, y].
 */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const browser = await chromium.launch();
const errors = [];

for (const j of jobs) {
  const ctx = await browser.newContext({
    viewport: { width: j.width ?? 1440, height: j.height ?? 900 },
    deviceScaleFactor: j.scale ?? 1,
    reducedMotion: j.motion === 'reduce' ? 'reduce' : 'no-preference',
    javaScriptEnabled: j.js !== false,
  });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`${j.out}: ${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`${j.out}: pageerror: ${e.message}`));
  await page.goto(j.url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const a of j.actions ?? []) {
    const [kind, ...args] = a;
    if (kind === 'hover') await page.hover(args[0]);
    else if (kind === 'click') await page.click(args[0]);
    else if (kind === 'key') await page.keyboard.press(args[0]);
    else if (kind === 'focus') await page.focus(args[0]);
    else if (kind === 'wait') await page.waitForTimeout(args[0]);
    else if (kind === 'scroll') await page.locator(args[0]).first().scrollIntoViewIfNeeded();
    else if (kind === 'eval') await page.evaluate(args[0]);
    else if (kind === 'move') await page.mouse.move(args[0], args[1]);
    else if (kind === 'down') await page.mouse.down();
    else if (kind === 'up') await page.mouse.up();
  }
  await page.waitForTimeout(j.wait ?? 300);
  const opts = { path: j.out, fullPage: !!j.full };
  if (j.clip) opts.clip = { x: j.clip[0], y: j.clip[1], width: j.clip[2], height: j.clip[3] };
  if (j.selector) await page.locator(j.selector).first().screenshot({ path: j.out });
  else await page.screenshot(opts);
  await ctx.close();
}

await browser.close();
if (errors.length) console.log(errors.join('\n'));
console.log(`shots: ${jobs.length}`);
