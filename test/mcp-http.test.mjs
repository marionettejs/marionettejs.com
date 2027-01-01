import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, readFile, writeFile, rm, mkdir, cp, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { unstable_dev } from 'wrangler';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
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

test('Worker HTTP keeps verified package tools when optional ecosystem snapshot is absent or tampered', {timeout:90_000}, async t => {
  const actual = JSON.parse(await readFile('output/mcp/snapshot.json','utf8'));
  for (const variant of ['absent','tampered']) {
    const dir = await mkdtemp(join(tmpdir(),'marionette-ecosystem-worker-'));
    t.after(()=>rm(dir,{recursive:true,force:true}));
    for (const path of ['mcp','scripts','content/ecosystem-index.mjs','content/ecosystem-categories.mjs','content/library-docs/skills']) {
      await mkdir(join(dir,path,'..'),{recursive:true});
      await cp(resolve(path),join(dir,path),{recursive:true});
    }
    await symlink(resolve('node_modules'),join(dir,'node_modules'),'dir');
    await mkdir(join(dir,'output/mcp'),{recursive:true});
    const snapshot=structuredClone(actual);
    if (variant==='absent') delete snapshot.ecosystem;
    else snapshot.ecosystem.guides[0].body += '\nchanged fixture bytes';
    await writeFile(join(dir,'output/mcp/snapshot.json'),JSON.stringify(snapshot));
    const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
    delete config.build;delete config.routes;delete config.account_id;
    config.main=join(dir,'mcp/worker.mjs');
    const configPath=join(dir,'wrangler.json');
    await writeFile(configPath,JSON.stringify(config));
    const worker=await unstable_dev(config.main,{config:configPath,ip:'127.0.0.1',port:0,inspectorPort:0,
      local:true,logLevel:'error',experimental:{disableExperimentalWarning:true,watch:false}});
    const transport=new StreamableHTTPClientTransport(new URL(`http://${worker.address}:${worker.port}/mcp`));
    const client=new Client({name:'ecosystem-worker-isolation',version:'1.0.0'});
    try {
      await client.connect(transport);
      const catalog=JSON.parse((await client.readResource({uri:'marionette://catalog'})).contents[0].text);
      assert.deepEqual(catalog.provenance,actual.provenance,variant);
      assert.equal(catalog.ecosystem,undefined,variant);
      assert.ok(!(await client.listTools()).tools.some(t=>t.name==='search_ecosystem'||t.name==='get_ecosystem_guide'),variant);
      await assert.rejects(client.readResource({uri:'marionette://ecosystem'}));
      const args={version:actual.provenance.packageVersion,sourceRevision:actual.provenance.sourceRevision,code:'MN0004'};
      const ok=await client.callTool({name:'get_diagnostic',arguments:args});
      assert.equal(ok.structuredContent.diagnostic.code,'MN0004');
      assert.equal((await client.callTool({name:'get_diagnostic',arguments:{...args,version:'wrong'}})).isError,true);
      assert.equal((await client.callTool({name:'get_diagnostic',arguments:{...args,sourceRevision:'0'.repeat(40)}})).isError,true);
    } finally {await client.close();await worker.stop();}
  }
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
