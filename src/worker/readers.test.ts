import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forReader, wantsMarkdown } from './readers.ts';
import { namedPath, pageIndex, similarPages, type Page } from './similar.ts';

const page = (path: string, title: string, line = 'A line.'): Page => ({ path, title, line });
const pages = [
  page('/', 'Compliance quick reference for SaaS companies'),
  page('/soc-2', 'SOC 2 compliance checklist for SaaS'),
  page('/iso-27001', 'ISO 27001 checklist'),
  page('/gdpr', 'GDPR checklist for SaaS'),
  page('/hipaa', 'HIPAA checklist'),
  page('/pci-dss', 'PCI DSS checklist'),
  page('/eu-ai-act', 'EU AI Act checklist'),
  page('/nist-csf', 'NIST CSF 2.0 guide'),
  page('/sector-regimes', 'Sector regimes for SaaS companies'),
  page('/compare', 'Compliance frameworks compared'),
  page('/about', 'How this is maintained'),
  page('/blog/hipaa-breach-notification-rule', 'HIPAA breach notification rule: The 60-day clock'),
  page('/blog/how-long-soc-2-valid', 'How long is a SOC 2 report valid?'),
  page('/blog/dora-compliance-checklist', 'DORA compliance checklist'),
];
const index = pageIndex(pages);

test('an address names a page in other words', () => {
  const cases: Record<string, string | undefined> = {
    '/soc2': '/soc-2',
    '/soc-2-checklist': '/soc-2',
    '/soc-2-type-2': '/soc-2',
    '/frameworks/gdpr': '/gdpr',
    '/checklists/iso27001-certification': '/iso-27001',
    '/pci': '/pci-dss',
    '/ai-act': '/eu-ai-act',
    '/nist-csf-2.0': '/nist-csf',
    '/hipaa-breach-notification-rule': '/blog/hipaa-breach-notification-rule',
    '/soc-2-vs-iso27001': '/compare?a=soc-2&b=iso-27001',
    '/soc-2-type-1': undefined,
    '/hipaa-fines': undefined,
    '/wp-login': undefined,
    '/constructor': undefined,
  };
  for (const [address, path] of Object.entries(cases)) assert.equal(namedPath(index, address), path, address);
});

test('the closest pages come first, also for a misspelled address', () => {
  const closest = (address: string) => similarPages(index, address).pages.map((found) => found.path);
  assert.equal(closest('/hippa-breach')[0], '/blog/hipaa-breach-notification-rule');
  assert.equal(closest('/soc-2-cost')[0], '/soc-2');
  assert.ok(closest('/hipaa-breach-fines').includes('/hipaa'));
  assert.deepEqual(similarPages(index, '/nis2'), { pages: [], unknown: ['nis'] });
  assert.deepEqual(similarPages(index, '/cyber-resilience-act').unknown, ['cyber', 'resilience']);
});

test('only a client that names Markdown gets it', () => {
  assert.equal(wantsMarkdown('text/markdown, text/html;q=0.9, */*;q=0.1'), true);
  assert.equal(wantsMarkdown('text/html, text/markdown;q=0.5'), false);
  assert.equal(wantsMarkdown('*/*'), false);
  assert.equal(wantsMarkdown(null), false);
});

const html = (body: string, status = 200) => new Response(body, { status, headers: { 'content-type': 'text/html' } });
const files: Record<string, () => Response> = {
  '/page-index.json': () => Response.json(index),
  '/soc-2': () => html('<h1>SOC 2</h1>'),
  '/soc-2.md': () => new Response('# SOC 2'),
  '/soc-2-checklist.csv': () => new Response('Item'),
  '/api/soc-2.json': () => Response.json({}),
};
const blank = () => html('<div class="x" data-similar hidden><ul class="y" data-similar-list></ul></div>', 404);
const assets = { fetch: async (request: Request) => (files[new URL(request.url).pathname] ?? blank)() };
const read = async (path: string, accept?: string) => {
  const request = new Request(`https://comply.wiki${path}`, accept ? { headers: { accept } } : {});
  return forReader(request, await assets.fetch(request), assets);
};

test('a page is HTML or its Markdown copy', async () => {
  const asHtml = await read('/soc-2', 'text/html');
  assert.equal(await asHtml.text(), '<h1>SOC 2</h1>');
  assert.equal(asHtml.headers.get('vary'), 'Accept');
  for (const response of [await read('/soc-2', 'text/markdown, */*'), await read('/soc-2.md')]) {
    assert.equal(await response.text(), '# SOC 2');
    assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
    assert.equal(response.headers.get('link'), '<https://comply.wiki/soc-2>; rel="canonical"');
  }
});

test('an address without a page goes to the page that it means', async () => {
  const to = async (path: string) => {
    const response = await read(path);
    assert.equal(response.status, 301, path);
    return response.headers.get('location')?.replace('https://comply.wiki', '');
  };
  assert.equal(await to('/SOC2/'), '/soc-2');
  assert.equal(await to('/frameworks/soc2.md'), '/soc-2.md');
  assert.equal(await to('/pricing'), '/#key-facts');
  assert.equal(await to('/pricing.md'), '/index.md');
  assert.equal(await to('/soc-2-vs-iso-27001.md'), '/compare.md');
  assert.equal(await to('/agents.md'), '/llms.txt');
  assert.equal(await to('/feed.xml'), '/blog/rss.xml');
  assert.equal(await to('/checklists/soc2.csv'), '/soc-2-checklist.csv');
  assert.equal(await to('/api/soc2'), '/api/soc-2.json');
  assert.equal(await to('/gdpr-checklist.pdf'), '/gdpr');
  assert.equal(await to('/compare/hipaa-vs-soc-2'), '/compare.md');
});

test('an unknown address answers 404 with the closest pages, in the form of the client', async () => {
  const browser = await read('/hipaa-breach-fines', 'text/html,*/*;q=0.8');
  assert.equal(browser.status, 404);
  assert.match(await browser.text(), /<div class="x" data-similar><ul class="y" data-similar-list><li><a href="\/blog\/hipaa-breach/);
  const agent = await read('/hipaa-breach-fines', '*/*');
  assert.equal(agent.status, 404);
  assert.match(await agent.text(), /\(https:\/\/comply\.wiki\/blog\/hipaa-breach-notification-rule\.md\)/);
  assert.match(await (await read('/missing.png', 'text/html')).text(), /data-similar hidden/);
  assert.match(await (await read('/missing.png', '*/*')).text(), /^# Page not found/);
  for (const path of ['/openapi.json', '/api/nis2']) {
    const data = await read(path);
    assert.equal(data.status, 404);
    assert.equal(((await data.json()) as { error: string }).error, 'not_found');
  }
  assert.equal((await read('/%E0%A4%A')).status, 404);
});
