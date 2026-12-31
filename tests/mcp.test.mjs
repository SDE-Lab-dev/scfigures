// Runs the packed MCP server against the build output
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import test from 'node:test';

const dist = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../dist');

test('the MCP server finds figures and returns analysis code', async (t) => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'scfigures-mcp-'));
  execFileSync('tar', ['xzf', path.join(dist, 'scfigures-mcp.tgz'), '-C', tmp]);
  const web = createServer((q, r) => {
    try { r.end(readFileSync(path.join(dist, new URL(q.url, 'http://x').pathname))); } catch { r.writeHead(404).end(); }
  });
  await new Promise((ok) => web.listen(0, '127.0.0.1', ok));
  const child = spawn(process.execPath, [path.join(tmp, 'package/server.mjs')], { env: { ...process.env, SCFIGURES_URL: `http://127.0.0.1:${web.address().port}` }, stdio: ['pipe', 'pipe', 'inherit'] });
  t.after(() => { child.kill(); web.close(); web.closeAllConnections(); rmSync(tmp, { recursive: true }); });
  const wait = new Map();
  createInterface({ input: child.stdout }).on('line', (l) => { const m = JSON.parse(l); wait.get(m.id)?.(m); });
  let n = 0;
  const rpc = (method, params) => new Promise((ok) => { wait.set(++n, ok); child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: n, method, params })}\n`); });
  const call = async (name, args) => (await rpc('tools/call', { name, arguments: args })).result;

  const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
  assert.equal(init.result.protocolVersion, '2025-06-18');
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
  assert.deepEqual((await rpc('tools/list')).result.tools.map((x) => x.name), ['search_figures', 'get_analysis_code']);

  for (const [lang, dir] of [['en', ''], ['ja', 'ja/']]) {
    const guides = JSON.parse(readFileSync(path.join(dist, dir, 'data/guides.json'), 'utf8'));
    assert.ok(guides.length > 0);
    const all = (await call('search_figures', { lang })).content[0].text;
    for (const g of guides) {
      assert.ok(all.includes(g.id), g.id);
      const text = (await call('get_analysis_code', { id: g.id, lang })).content[0].text;
      for (const s of [...g.steps.map((x) => x.code), ...g.differences, ...g.inputs.map((i) => i.url), g.setup, g.origin]) assert.ok(text.includes(s), `${g.id}: ${s.slice(0, 60)}`);
      if (lang === 'en') assert.doesNotMatch(text, /[\u3000-\u30ff\u4e00-\u9fff]/, g.id);
    }
    const one = (await call('get_analysis_code', { id: guides[0].id, step: 2, lang })).content[0].text;
    assert.ok(one.includes(guides[0].steps[1].code) && !one.includes(guides[0].steps[0].code));
  }
  assert.match((await call('search_figures', { query: 'Seurat 大腸' })).content[0].text, /qi-2022/);
  assert.match((await call('search_figures', { query: 'zzz' })).content[0].text, /No figures found/);
  assert.equal((await call('get_analysis_code', { id: 'no-such' })).isError, true);
  assert.equal((await call('get_analysis_code', { id: 'qi-2022-colorectal-fig-1b', step: 99 })).isError, true);
  assert.equal((await rpc('no/such')).error.code, -32601);
});
