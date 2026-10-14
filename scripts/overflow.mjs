import { chromium } from 'playwright';
const [,, base, ...paths] = process.argv;
const b = await chromium.launch();
for (const w of [320, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 700 } });
  const p = await ctx.newPage();
  for (const path of paths) {
    await p.goto(base + path, { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const rc = el.getBoundingClientRect();
        if (rc.width === 0) continue;
        // ignore elements inside horizontal scrollers
        let s = el.parentElement, scroller = false;
        while (s) { const o = getComputedStyle(s).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { scroller = true; break; } s = s.parentElement; }
        if (scroller) continue;
        if (rc.right > W + 0.5 || rc.left < -0.5) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].slice(0,2).join('.')} [${Math.round(rc.left)},${Math.round(rc.right)}]`);
      }
      return { W, sw: document.documentElement.scrollWidth, out: out.slice(0, 8) };
    });
    console.log(w, path, 'scrollWidth', r.sw, '/', r.W, r.out.join(' | '));
  }
  await ctx.close();
}
await b.close();
