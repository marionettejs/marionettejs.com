import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { unstable_dev } from 'wrangler';
import { verifyMcp } from '../scripts/verify-mcp.mjs';

test('Workers HTTP and local stdio agree on every document, example, and provenance record', { timeout: 90_000 }, async t => {
  const directory = await mkdtemp(join(tmpdir(), 'marionette-worker-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'));
  // Test the already-built artifact; rebuilding here races other corpus tests.
  delete config.build; delete config.routes; delete config.account_id;
  config.main = resolve('mcp/worker.mjs');
  const configPath = join(directory, 'wrangler.json');
  await writeFile(configPath, JSON.stringify(config));
  const worker = await unstable_dev(config.main, {
    config: configPath,
    ip: '127.0.0.1', port: 0, inspectorPort: 0, local: true,
    logLevel: 'error', experimental: { disableExperimentalWarning: true, watch: false },
  });
  t.after(() => worker.stop());
  const endpoint = `http://${worker.address}:${worker.port}/mcp`;
  const snapshot = JSON.parse(await readFile('output/mcp/snapshot.json', 'utf8'));
  assert.match(snapshot.deploymentRevision, /^[a-f0-9]{40}$/);
  await assert.rejects(verifyMcp(endpoint, 'wrong-revision'), /MCP deployment revision/);
  const result = await verifyMcp(endpoint, snapshot.deploymentRevision);
  assert.equal(result.deploymentRevision, snapshot.deploymentRevision);
  assert.equal(result.companions, snapshot.companions.length);
  assert.ok(result.checks.includes('every companion resource'));
  t.diagnostic(`${result.documents} complete documents, ${result.companions} companion resources, ${result.examples} complete examples, ${result.equivalentToolCalls} equivalent tool calls`);
});

test('MCP verification reports upstream failures before revision mismatches', async t => {
  const server = createServer((_request, response) => {
    response.writeHead(502);
    response.end('Bad Gateway');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await assert.rejects(
    verifyMcp(`http://127.0.0.1:${server.address().port}/mcp`, 'a'.repeat(40)),
    /MCP server failure: HTTP 502/,
  );
});
