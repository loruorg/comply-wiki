import { chromium } from 'playwright';
const base = process.argv[2];
const paths = process.argv.slice(3);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage();
const errs = [];
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`${p.url()}: ${m.text()}`); });
p.on('pageerror', (e) => errs.push(`${p.url()}: pageerror ${e.message}`));
for (const path of paths) {
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.mouse.wheel(0, 3000);
  await p.waitForTimeout(800);
}
await b.close();
console.log(errs.length ? errs.join('\n') : 'no console errors');
