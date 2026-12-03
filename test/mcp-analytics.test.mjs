import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createToolObserver } from '../mcp/analytics.mjs';
import { createDocsHttpHandler } from '../mcp/http.mjs';
import { createDocsServerFactory } from '../mcp/tools.mjs';

const endpoint = 'https://mcp.marionettejs.com/mcp';
const snapshot = JSON.parse(await readFile('output/mcp/snapshot.json', 'utf8'));
const factory = createDocsServerFactory(snapshot);
const env = { MCP_ANALYTICS_MODE: 'test', MCP_ANALYTICS_PROJECT_TOKEN: 'fake-project-token' };
const captureId = /^ses_[a-f0-9]{12}4[a-f0-9]{3}[89ab][a-f0-9]{15}$/;

test('disabled, unconfigured and privacy-signal requests get no observer', () => {
  const request = new Request(endpoint);
  const ctx = { waitUntil: () => assert.fail('unexpected analytics') };
  for (const mode of [undefined, '', 'false', 'off']) {
    assert.equal(createToolObserver(request, { ...env, MCP_ANALYTICS_MODE: mode }, ctx), undefined);
  }
  assert.equal(createToolObserver(request, { MCP_ANALYTICS_MODE: 'on' }, ctx), undefined);
  for (const header of ['Sec-GPC', 'DNT']) {
    assert.equal(createToolObserver(new Request(endpoint, { headers: { [header]: '1' } }), env, ctx), undefined);
  }
});

for (const version of ['2025-11-25', '2026-07-28']) {
  test(`${version} records only allowed metadata across concurrent tools and does not wait for delivery`, { timeout: 10_000 }, async t => {
    const http = createDocsHttpHandler(factory, snapshot.deploymentRevision);
    t.after(() => http.close());
    const events = [], background = [];
    const ctx = { waitUntil: promise => background.push(promise) };
    const { promise: delivery, reject } = Promise.withResolvers();
    t.after(() => reject(new Error('mock endpoint offline')));
    const send = async (url, init) => {
      events.push({ url, method: init.method, redirect: init.redirect, headers: init.headers, data: JSON.parse(init.body) });
      return delivery;
    };
    const client = new Client({ name: 'not-an-analytics-property', version: '1.0.0' },
      { versionNegotiation: { mode: version.startsWith('2025') ? 'legacy' : { pin: version } } });
    t.after(() => client.close());
    await client.connect(new StreamableHTTPClientTransport(new URL(endpoint), { fetch: (url, init) => {
      const request = new Request(url, init);
      request.headers.set('host', new URL(url).host);
      request.headers.set('authorization', 'Bearer never-forward');
      request.headers.set('x-forwarded-for', '192.0.2.12');
      return http.fetch(request, createToolObserver(request, env, ctx, send));
    } }));
    await client.listTools();
    await client.readResource({ uri: 'marionette://catalog' });
    assert.equal(events.length, 0);
    const docVersion = snapshot.provenance.packageVersion;
    const docID = 'docs/api/region.md';
    const [found, empty, failed] = await Promise.all([
      client.callTool({ name: 'get_doc', arguments: { path: docID, version: docVersion } }),
      client.callTool({ name: 'search_docs', arguments: { query: 'dontcapturepersonabcxyz', version: docVersion } }),
      client.callTool({ name: 'get_doc', arguments: { path: 'do-not-capture-this-path', version: 'private-version-value' } }),
    ]);
    assert.equal(found.structuredContent.document.id, docID);
    assert.equal(empty.structuredContent.total, 0);
    assert.equal(failed.isError, true);

    assert.equal(background.length, 3);
    const ids = events.map(x => x.data.distinct_id);
    assert.equal(new Set(ids).size, 3);
    assert.ok(ids.every(x => captureId.test(x)));
    const data = events.map(({ data: { distinct_id, timestamp, ...data }, ...http }) => {
      assert.equal(data.properties.$session_id, distinct_id);
      delete data.properties.$session_id;
      assert.equal(new Date(timestamp).toISOString(), timestamp);
      assert.ok(Number.isInteger(data.properties.$mcp_duration_ms) && data.properties.$mcp_duration_ms >= 0);
      delete data.properties.$mcp_duration_ms;
      return { ...http, data };
    });
    const expected = (name, outcome, more = {}) => ({
      url: 'https://eu.i.posthog.com/i/v0/e/',
      method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json' },
      data: {
        api_key: 'fake-project-token', event: '$mcp_tool_call',
        properties: {
          $process_person_profile: false, $geoip_disable: true, $mcp_server_name: 'marionette-docs',
          $mcp_source: 'posthog_mcp_analytics',
          $mcp_tool_name: name, $mcp_is_error: outcome === 'tool_error', outcome, analytics_test: true, ...more,
        },
      },
    });
    assert.deepEqual(Object.fromEntries(data.map(x => [x.data.properties.outcome, x])), {
      ok: expected('get_doc', 'ok', { doc_id: docID }),
      no_match: expected('search_docs', 'no_match'),
      tool_error: expected('get_doc', 'tool_error', { $mcp_error_type: 'tool_error' }),
    });
    // Reject only after the RPCs and assertions succeeded, which catches accidental awaiting.
    reject(new Error('mock endpoint offline'));
    await Promise.all(background);
  });
}

test('production mode explicitly leaves the internal test filter off', async () => {
  const request = new Request(endpoint);
  let background, tested;
  const observer = createToolObserver(request, { ...env, MCP_ANALYTICS_MODE: 'on' }, { waitUntil: p => { background = p; } },
    async (_url, init) => {
      tested = JSON.parse(init.body).properties.analytics_test;
      return new Response(null, { status: 503 });
    });
  observer('get_doc', 'ok');
  await background;
  assert.equal(tested, false);
});
