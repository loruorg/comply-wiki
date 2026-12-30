import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withSearchHeaders } from './files.ts';

const ask = (path: string, status = 200) => withSearchHeaders(new Request(`https://comply.wiki${path}`), new Response('x', { status })).headers;

test('a spreadsheet names its page as the original', () => {
  assert.equal(ask('/iso-27001-checklist.xlsx').get('link'), '<https://comply.wiki/iso-27001>; rel="canonical"');
  assert.equal(ask('/templates/risk-register.csv').get('link'), '<https://comply.wiki/templates/risk-register>; rel="canonical"');
  assert.equal(ask('/research/shared-controls.csv').get('link'), '<https://comply.wiki/research/shared-controls>; rel="canonical"');
});

test('feeds and JSON stay out of search', () => {
  for (const path of ['/deadlines.ics', '/api/soc-2.json', '/blog/rss.xml']) assert.equal(ask(path).get('x-robots-tag'), 'noindex');
});

test('pages, sitemaps and missing files keep their headers', () => {
  for (const path of ['/soc-2', '/sitemap-0.xml', '/tools']) {
    assert.equal(ask(path).get('link'), null);
    assert.equal(ask(path).get('x-robots-tag'), null);
  }
  assert.equal(ask('/templates/none.csv', 404).get('link'), null);
});
