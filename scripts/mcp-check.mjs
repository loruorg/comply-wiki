/**
 * Drives the MCP server the way clients do: with and without a handshake, in
 * the stateless protocol, every tool, and the mistakes that agents make.
 *
 *   node scripts/mcp-check.mjs [base]     default http://localhost:8787
 */
import assert from 'node:assert/strict';

const base = process.argv[2] ?? 'http://localhost:8787';
const url = `${base}/mcp`;
const json = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
let next = 0;
const ask = (init) => fetch(url, { signal: AbortSignal.timeout(20_000), ...init });

async function send(method, params, headers = {}) {
  const res = await ask({ method: 'POST', headers: { ...json, ...headers }, body: JSON.stringify({ jsonrpc: '2.0', id: ++next, method, ...(params ? { params } : {}) }) });
  return { status: res.status, body: await res.json() };
}
async function call(name, args) {
  const { status, body } = await send('tools/call', { name, arguments: args });
  assert.equal(status, 200, `${name}: status ${status}`);
  assert.ok(body.result, `${name}: ${JSON.stringify(body.error)}`);
  if (!body.result.isError) assert.deepEqual(JSON.parse(body.result.content[0].text), body.result.structuredContent);
  return body.result;
}
const data = async (name, args) => {
  const r = await call(name, args);
  assert.ok(!r.isError, `${name}: ${r.content[0].text}`);
  return r.structuredContent;
};
const refuses = async (name, args, pattern) => {
  const r = await call(name, args);
  assert.ok(r.isError, `${name} accepted ${JSON.stringify(args)}`);
  assert.match(r.content[0].text, pattern);
};

const checks = {
  async 'handshake and tool list'() {
    const { body } = await send('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check', version: '1' } });
    assert.equal(body.result.protocolVersion, '2025-06-18');
    assert.equal((await send('initialize', { protocolVersion: '1999-01-01' })).body.result.protocolVersion, '2025-11-25');
    const note = await ask({ method: 'POST', headers: json, body: '{"jsonrpc":"2.0","method":"notifications/initialized"}' });
    assert.equal(note.status, 202);
    const { tools } = (await send('tools/list')).body.result;
    assert.deepEqual(tools.map((t) => t.name), ['list_frameworks', 'find_frameworks', 'get_framework', 'get_checklist', 'search_items', 'shared_controls', 'upcoming_dates']);
    assert.ok(tools.every((t) => t.annotations.readOnlyHint && t.title && t.description));
  },
  async 'stateless protocol'() {
    const meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} };
    const head = (method, name) => ({ 'mcp-protocol-version': '2026-07-28', 'mcp-method': method, ...(name ? { 'mcp-name': name } : {}) });
    const found = await send('server/discover', { _meta: meta }, head('server/discover'));
    assert.ok(found.body.result.supportedVersions.includes('2026-07-28'));
    const list = await send('tools/list', { _meta: meta }, head('tools/list'));
    assert.equal(list.body.result.resultType, 'complete');
    const ok = await send('tools/call', { _meta: meta, name: 'get_checklist', arguments: { framework: 'dora' } }, head('tools/call', 'get_checklist'));
    assert.equal(ok.body.result.structuredContent.slug, 'dora');
    const wrong = await send('tools/call', { _meta: meta, name: 'get_checklist', arguments: {} }, head('tools/call', 'get_framework'));
    assert.deepEqual([wrong.status, wrong.body.error.code], [400, -32020]);
    const old = await send('tools/list', { _meta: { ...meta, 'io.modelcontextprotocol/protocolVersion': '2030-01-01' } }, head('tools/list'));
    assert.equal(old.body.error.code, -32022);
    assert.equal((await send('resources/list', { _meta: meta }, head('resources/list'))).status, 404);
  },
  async 'tools answer from the book'() {
    const { frameworks } = await data('list_frameworks', {});
    assert.ok(frameworks.length >= 12);
    await Promise.all(
      frameworks.map(async (f) => {
        const all = await data('get_checklist', { framework: f.designation, kind: 'all' });
        assert.equal(all.sections.reduce((n, s) => n + s.items.length, 0), f.itemCount, f.slug);
      }),
    );
    const work = await data('get_checklist', { framework: 'soc2' });
    assert.ok(work.sections.every((s) => s.kind === 'checklist'));
    const one = await data('get_checklist', { framework: 'soc-2', section: work.sections[1].id });
    assert.equal(one.sections.length, 1);
    const facts = await data('get_framework', { framework: 'ISO 27001' });
    assert.ok(facts.facts.length === 9 && facts.sources.length && !facts.procedures);
    const need = await data('find_frameworks', { statements: ['us-sec', 'eu'] });
    assert.deepEqual(need.frameworks.map((f) => f.slug), ['gdpr', 'soc-2', 'nist-csf'], 'the law comes first');
    assert.match(work.notShown, /9 of 39 items .*kind "all"/);
    const scripts = (await data('get_checklist', { framework: 'pci-dss' })).sections.flatMap((s) => s.notes);
    assert.ok(scripts.some((n) => /6\.4\.3 and 11\.6\.1 left SAQ A/.test(n.title)), 'the notes of a section come with it');
    assert.ok((await data('get_framework', { framework: 'pci-dss' })).scopeNotes.length > 0);
    const hits = await data('search_items', { query: 'access reviews', frameworks: ['soc-2'] });
    assert.ok(hits.total > 0 && hits.items.every((i) => i.framework === 'soc-2' && i.url));
    for (const [one, other] of [['encryption', 'encrypted'], ['subprocessor', 'sub-processors'], ['notification', 'notify']]) {
      assert.equal((await data('search_items', { query: one })).total, (await data('search_items', { query: other })).total, one);
    }
    const slugs = async (query) => (await data('search_items', { query, limit: 50 })).items?.map((i) => i.framework) ?? [];
    assert.ok((await slugs('encryption')).includes('pci-dss'), 'cryptography is encryption');
    assert.ok((await slugs('multi-factor authentication')).includes('soc-2'), 'MFA is multi-factor authentication');
    const none = await data('search_items', { query: 'stolen laptop' });
    assert.ok(none.total === 0 && none.partial.some((i) => i.framework === 'hipaa') && /only these 12/.test(none.next));
    assert.ok((await data('search_items', { query: 'SSO' })).items.every((i) => /single sign-on|sso/i.test(JSON.stringify(i))));
    assert.ok((await data('search_items', { query: '164.312' })).items.every((i) => i.framework === 'hipaa'));
    const shared = await data('shared_controls', { frameworks: ['soc-2', 'iso-27001'] });
    assert.ok(shared.shared > 5 && shared.controls[0].frameworks.length === 2);
    const dates = (await data('upcoming_dates', { days: 3650 })).dates;
    assert.ok(dates.length > 0 && dates.every((d, i) => i === 0 || d.date >= dates[i - 1].date));
  },
  async 'mistakes get a way forward'() {
    await refuses('get_checklist', { framework: 'sox' }, /no framework "sox"\. Use one of: soc-2/);
    await refuses('get_checklist', {}, /needs framework/);
    await refuses('get_checklist', { framework: 'soc-2', format: 'md' }, /no argument "format"\. It takes: framework, kind, section/);
    await refuses('get_checklist', { framework: 'soc-2', section: 'nope' }, /Its sections are:/);
    for (const args of [{ statements: ['mars'] }, { statements: [] }, {}]) await refuses('find_frameworks', args, /for example \{"statements":\["eu"\]\}\. eu = .*fed = /);
    const future = await send('tools/list', undefined, { 'mcp-protocol-version': '2031-01-01' });
    assert.deepEqual([future.status, future.body.error.code], [400, -32022]);
    await refuses('search_items', { query: 'mfa', limit: 500 }, /from 1 to 50/);
    const tool = await send('tools/call', { name: 'get_controls', arguments: {} });
    assert.match(tool.body.error.message, /The tools are: list_frameworks/);
    assert.match((await send('prompts/list')).body.error.message, /call tools\/list/);
    const bad = await ask({ method: 'POST', headers: json, body: '{' });
    assert.equal(bad.status, 400);
  },
  async 'other methods'() {
    assert.equal((await ask({ headers: { accept: 'text/event-stream' } })).status, 405);
    const page = await ask({ headers: { accept: 'text/html' }, redirect: 'manual' });
    assert.deepEqual([page.status, new URL(page.headers.get('location')).pathname], [302, '/integrations/mcp']);
    const cors = await ask({ method: 'OPTIONS', headers: { origin: 'https://example.com' } });
    assert.deepEqual([cors.status, cors.headers.get('access-control-allow-origin')], [204, '*']);
    const batch = await ask({ method: 'POST', headers: json, body: '[{"jsonrpc":"2.0","id":1,"method":"ping"},{"jsonrpc":"2.0","method":"notifications/x"}]' });
    assert.equal((await batch.json()).length, 1);
    assert.equal((await ask({ method: 'POST', headers: json, body: JSON.stringify({ a: 'x'.repeat(70_000) }) })).status, 413);
  },
};

const results = await Promise.allSettled(Object.values(checks).map((run) => run()));
Object.keys(checks).forEach((name, i) => {
  const r = results[i];
  console.log(`${r.status === 'fulfilled' ? 'ok  ' : 'FAIL'} ${name}${r.status === 'rejected' ? `\n     ${r.reason.message}` : ''}`);
});
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
