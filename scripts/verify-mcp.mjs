import { isCandidatePublication } from './publication-status.mjs';
import { verifyEcosystemPublication, validatePublicationOrigin } from './verify-ecosystem.mjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { SkillsClient } from '@modelcontextprotocol/client/ext/skills';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

export async function verifyMcp(endpoint, expectedRevision, { verifyWebsiteEcosystem = false, siteOrigin } = {}) {
  const publicationOrigin = verifyWebsiteEcosystem ? validatePublicationOrigin(siteOrigin) : undefined;
  const { loadSnapshot } = await import('../mcp/load.mjs');
  const snapshot = await loadSnapshot({ requireEcosystem: true });
  const corpus = { ...snapshot.provenance, documents: snapshot.documents };
  const version = corpus.packageVersion;
  const clients = [new Client({ name: 'marionette-http-verification', version: '1.0.0' }), new Client({ name: 'marionette-stdio-verification', version: '1.0.0' })];
  const responses = [];
  let observedRevision = null;
  const http = new StreamableHTTPClientTransport(new URL(endpoint), { fetch: async (url, options) => {
    const response = await fetch(url, options);
    assert.ok(response.status < 500, `MCP server failure: HTTP ${response.status}`);
    observedRevision = response.headers.get('x-marionette-revision');
    assert.equal(response.headers.get('mcp-session-id'), null);
    if (expectedRevision) assert.equal(observedRevision, expectedRevision, 'MCP deployment revision');
    const bytes = (await response.clone().arrayBuffer()).byteLength;
    assert.ok(bytes <= 131_072, `Response exceeded 128 KiB: ${bytes}`);
    responses.push({ status: response.status, bytes });
    return response;
  } });
  const stdio = new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../mcp/server.mjs', import.meta.url))], stderr: 'pipe' });
  const skillUri = 'skill://marionette/SKILL.md';
  const verifySkill = async client => {
    const skills = new SkillsClient(client);
    assert.ok(skills.supported);
    const { skills: entries } = await skills.list();
    assert.deepEqual(entries.map(entry => entry.uri), [skillUri]);
    const { skill } = await skills.get(skillUri);
    assert.deepEqual(skill, entries[0]);
    assert.equal(skill.resources.length, 1);
    const file = await skills.read(skill);
    assert.equal(file.mimeType, 'text/markdown');
    assert.equal(file.verified, true);
    assert.equal(file.text, snapshot.skillMarkdown);
    await assert.rejects(client.readResource({ uri: 'skill://marionette/scripts/docs.mjs' }));
    return skill;
  };
  let calls = 0;
  try {
    await clients[0].connect(http); await clients[1].connect(stdio);
    assert.deepEqual(clients[0].getServerVersion(), clients[1].getServerVersion());
    const tools = await clients[0].listTools();
    assert.deepEqual(tools, await clients[1].listTools());
    assert.deepEqual(tools.tools.map(t => t.name).sort(), ['get_diagnostic', 'get_doc', 'get_ecosystem_guide', 'get_example', 'get_sections', 'get_symbol', 'search_docs', 'search_ecosystem', 'search_sections']);
    assert.ok(tools.tools.every(t => t.annotations.readOnlyHint && !t.annotations.openWorldHint));
    assert.deepEqual(await clients[0].listResources(), await clients[1].listResources());
    const skills = await Promise.all(clients.map(verifySkill));
    assert.deepEqual(skills[0], skills[1]);
    const catalogs = await Promise.all(clients.map(c => c.readResource({ uri: 'marionette://catalog' })));
    assert.deepEqual(catalogs[0], catalogs[1]);
    const catalog = JSON.parse(catalogs[0].contents[0].text);
    assert.equal(catalog.provenance.packageVersion, version);
    assert.deepEqual(catalog.companions, snapshot.companions.map(guide => guide.metadata));
    const ecosystemResources = await Promise.all(clients.map(c => c.readResource({ uri: 'marionette://ecosystem' })));
    assert.deepEqual(ecosystemResources[0], ecosystemResources[1]);
    const ecosystem = JSON.parse(ecosystemResources[0].contents[0].text);
    assert.deepEqual(ecosystem.provenance, snapshot.ecosystem.provenance, 'MCP ecosystem revision');
    const search = await Promise.all(clients.map(c => c.callTool({ name:'search_ecosystem', arguments:{ query:'Zag' } })));
    assert.deepEqual(search[0], search[1]);
    assert.notEqual(search[0].isError, true);
    assert.equal(search[0].structuredContent.results[0].guide.id, 'zag');
    const ecosystemGuides = await Promise.all(clients.map(c => c.callTool({ name:'get_ecosystem_guide', arguments:{ id:'zag', expectedCorpusSha256:ecosystem.provenance.corpusSha256 } })));
    assert.deepEqual(ecosystemGuides[0], ecosystemGuides[1]);
    assert.notEqual(ecosystemGuides[0].isError, true);
    calls += 2;
    let ecosystemOffset=0; const ecosystemIds=[];
    do {
      const pages=await Promise.all(clients.map(c=>c.callTool({name:'search_ecosystem',arguments:{offset:ecosystemOffset,limit:20,expectedCorpusSha256:ecosystem.provenance.corpusSha256}})));
      assert.deepEqual(pages[0],pages[1]);assert.notEqual(pages[0].isError,true);calls++;
      ecosystemIds.push(...pages[0].structuredContent.results.map(row=>row.id));
      ecosystemOffset=pages[0].structuredContent.nextOffset;
    }while(ecosystemOffset!==null);
    assert.equal(ecosystemIds.length,new Set(ecosystemIds).size);
    assert.equal(ecosystemIds.length,ecosystem.packageCount+snapshot.ecosystem.catalog.recipes.filter(recipe=>recipe.packageId===null).length);
    // Category pages may overlap, but pagination within each category never does.
    for (const category of ecosystem.categories) {
      let offset=0; const ids=[];
      do {
        const pages=await Promise.all(clients.map(c=>c.callTool({name:'search_ecosystem',arguments:{category:category.id,offset,limit:20,expectedCorpusSha256:ecosystem.provenance.corpusSha256}})));
        assert.deepEqual(pages[0],pages[1],category.id);
        assert.notEqual(pages[0].isError,true);calls++;
        const page=pages[0].structuredContent;
        assert.equal(page.total,category.count,category.id);
        ids.push(...page.results.map(row=>row.id)); offset=page.nextOffset;
      }while(offset!==null);
      const expected=category.id==='application-guides' ? snapshot.ecosystem.catalog.recipes.filter(r=>r.packageId===null).map(r=>r.id) :
        snapshot.ecosystem.catalog.entries.filter(row=>(row.categories??[row.category]).includes(category.id)).map(row=>row.id);
      assert.equal(ids.length,new Set(ids).size,category.id);
      assert.deepEqual(ids.sort(),expected.sort(),category.id);
    }
    const stale=await Promise.all(clients.map(c=>c.callTool({name:'get_ecosystem_guide',arguments:{id:'zag',expectedCorpusSha256:'0'.repeat(64)}})));
    assert.deepEqual(stale[0],stale[1]);assert.equal(stale[0].isError,true);calls++;

    const ecosystemGuide = ecosystemGuides[0].structuredContent.guide;
    const knownGuide = snapshot.ecosystem.guides.find(guide => guide.url === '/ecosystem/zag/guide.md');
    assert.equal(ecosystemGuide.markdown, knownGuide.body);
    assert.equal(ecosystemGuide.sha256, knownGuide.sha256);
    const websiteEcosystem = verifyWebsiteEcosystem ? await verifyEcosystemPublication(snapshot.ecosystem, ecosystem, ecosystemGuide, undefined, { siteOrigin: publicationOrigin }) : undefined;
    for (const { metadata, markdown } of snapshot.companions) {
      for (const client of clients) {
        const resource = await client.readResource({ uri: metadata.uri });
        assert.deepEqual(resource.contents, [{ uri: metadata.uri, mimeType: 'text/markdown', text: markdown }]);
      }
    }
    const call = async (name, args, error = false) => {
      const results = await Promise.all(clients.map(c => c.callTool({ name, arguments: { version, sourceRevision: corpus.sourceRevision, ...args } })));
      assert.deepEqual(results[0], results[1], `${name} transport parity`); calls++;
      assert.equal(results[0].isError === true, error, JSON.stringify(results[0].content).slice(0,500));
      if (error) return results[0];
      assert.deepEqual(JSON.parse(results[0].content[0].text), results[0].structuredContent);
      assert.deepEqual(results[0].structuredContent.provenance, catalog.provenance);
      return results[0].structuredContent;
    };
    if (isCandidatePublication(corpus.publication)) for (const sourceRevision of [undefined, '0'.repeat(40)]) {
      const error = await call('search_docs', { query: 'Region', sourceRevision }, true);
      assert.match(error.content[0].text, /Source revision mismatch/);
    }
    for (const query of ['Region', 'safely textContent', 'preserve draft while another list row changes', 'cancellation async startup', 'how do I diagnose MN0023?', 'zzzznosuchcontract', '__proto__', 'constructor', 'a'.repeat(200), 'View Region state data collection events render template lifecycle model application destroy '.repeat(2)]) {
      await call('search_docs', { query, limit: 10 });
    }
    const symbol = await call('get_symbol', { name: 'Region.show' });
    assert.equal(symbol.matches[0].member, 'show');
    const diagnostic = await call('get_diagnostic', { code: 'MN0004' });
    assert.equal(diagnostic.diagnostic.code, 'MN0004');
    await call('get_doc', { path: diagnostic.documentId });
    await call('get_symbol', { name: 'destroy', limit: 1, offset: 1 });
    await call('get_symbol', { name: '../secret' }, true);
    await call('get_diagnostic', { code: 'MN9999' }, true);
    const sections = await call('search_sections', { query: 'detachView', limit: 5 });
    const section = sections.results.find(item => item.characters <= 30_000);
    assert.ok(section);
    const selected = await call('get_sections', { ids: [section.id], maxCharacters: 30_000 });
    assert.equal(selected.sections[0].id, section.id);
    assert.deepEqual(selected.omitted, []);
    const omitted = await call('get_sections', { ids: [section.id], maxCharacters: 1 });
    assert.equal(omitted.omitted[0].id, section.id);
    await call('get_sections', { ids: ['../secret'] }, true);
    await call('get_sections', { ids: [section.id], version: 'latest' }, true);
    assert.equal((await call('search_sections', { query: 'the and' })).total, 0);
    // Concurrent requests must retain query-specific content and pagination.
    const regionMatches = await call('search_docs', { query: 'Region', limit: 5 });
    assert.ok(regionMatches.total > 5);
    await Promise.all(Array.from({ length: 12 }, async (_, i) => {
      const offset = i % 3;
      const page = await call('search_docs', { query: i % 2 ? 'zzzznosuchcontract' : 'Region', offset, limit: 2 });
      assert.equal(page.offset, offset);
      assert.equal(page.total, i % 2 ? 0 : regionMatches.total);
      assert.equal(page.nextOffset, i % 2 ? null : offset + 2);
      assert.deepEqual(page.results, i % 2 ? [] : regionMatches.results.slice(offset, offset + 2));
    }));
    let offset = 0, ids = [];
    do {
      const page = await call('search_docs', { query: 'Region', offset, limit: 2 });
      assert.ok(page.results.every(r => r.snippet.length <= 600 && new Set(r.matchedTerms).size === r.matchedTerms.length));
      ids.push(...page.results.map(r => r.id)); offset = page.nextOffset;
      if (offset === null) assert.equal(ids.length, page.total);
    } while (offset !== null);
    assert.equal(new Set(ids).size, ids.length);
    // Reconstruct every document, not just a search snippet or first page.
    for (const doc of corpus.documents) {
      let text = ''; offset = 0;
      do {
        const page = await call('get_doc', { path: doc.id, offset, limit: 12_000 });
        assert.equal(page.document.sha256, doc.sha256);
        assert.deepEqual(page.document.sourceSupplements, doc.sourceSupplements);
        assert.ok(page.content.length <= 12_000);
        text += page.content; offset = page.nextOffset;
      } while (offset !== null);
      assert.equal(text, doc.markdown);
    }
    const localExamples = snapshot.examples;
    for (const example of catalog.examples) {
      const localExample = localExamples.find(item => item.id === example.id);
      assert.ok(localExample, `Deployed example ${example.id} is absent from the local snapshot.`);
      let text = ''; offset = 0;
      do {
        const page = await call('get_example', { name: example.id, offset, limit: 1000 });
        text += page.content; offset = page.nextOffset;
      } while (offset !== null);
      assert.deepEqual(JSON.parse(text), JSON.parse(localExample.text), `Example content differs: ${example.id}`);
    }
    for (const unsupported of ['latest', 'next', '5', '4.1.3', '5.0.0-beta.1', `${version} `]) {
      for (const [name, args] of [['search_docs', { query: 'Region' }], ['get_doc', { path: corpus.documents[0].id }], ['get_example', { name: catalog.examples[0].id }]]) {
        const error = await call(name, { ...args, version: unsupported }, true);
        assert.ok(error.content[0].text.includes(`Supported version: ${version}. No fallback`));
      }
    }
    for (const [name, args] of [
      ['search_docs', { query: '' }], ['search_docs', { query: 'the and' }], ['search_docs', { query: 'x'.repeat(201) }],
      ['search_docs', { query: 'Region', limit: 11 }], ['search_docs', { query: 'Region', offset: -1 }],
      ['search_docs', { query: 'Region', version: undefined }], ['search_docs', { query: 'Region', extra: true }],
      ['get_doc', { path: '../package.json' }], ['get_doc', { path: '__proto__' }], ['get_doc', { path: 'https://example.com/' }],
      ['get_doc', { path: corpus.documents[0].id, limit: 12_001 }], ['get_doc', { path: corpus.documents[0].id, offset: 10_000_000 }],
      ['get_example', { name: '__proto__' }], ['get_example', { name: '../package.json' }],
    ]) await call(name, args, true);
    await assert.rejects(clients[0].readResource({ uri: 'file:///etc/passwd' }));
    const modern = new Client({ name: 'marionette-modern-verification', version: '1.0.0' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } });
    try {
      await modern.connect(new StreamableHTTPClientTransport(new URL(endpoint)));
      assert.deepEqual((await modern.listTools()).tools, tools.tools);
      assert.deepEqual(await verifySkill(modern), skills[0]);
      const result = await modern.callTool({ name: 'search_docs', arguments: { query: 'Region', version, sourceRevision: corpus.sourceRevision } });
      assert.deepEqual(result.structuredContent, await call('search_docs', { query: 'Region' }));
    } finally { await modern.close(); }
    const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
    const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
    for (const [method, expected] of [['GET', 405], ['DELETE', 405], ['PUT', 405]]) {
      assert.equal((await fetch(endpoint, { method, headers })).status, expected);
    }
    for (const origin of ['https://untrusted.example', 'null', 'invalid', 'file:///']) {
      assert.equal((await fetch(endpoint, { method: 'POST', headers: { ...headers, origin }, body })).status, 403);
    }
    assert.equal((await fetch(endpoint, { method: 'OPTIONS', headers: { origin: 'https://marionettejs.com', 'access-control-request-method': 'POST' } })).status, 200);
    for (const [payload, expected] of [['{',400], ['null',400], ['[]',400], ['x'.repeat(16_385),413]]) {
      assert.equal((await fetch(endpoint, { method: 'POST', headers, body: payload })).status, expected);
    }
    const stream = new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode('x'.repeat(16_385))); controller.close(); } });
    assert.equal((await fetch(endpoint, { method: 'POST', headers, body: stream, duplex: 'half' })).status, 413);
    assert.equal((await fetch(new URL('/other', endpoint))).status, 404);
    return { endpoint, ...(websiteEcosystem ? { websiteEcosystem } : {}), deploymentRevision: observedRevision, verifiedAt: new Date().toISOString(), provenance: catalog.provenance, documents: corpus.documents.length, companions: snapshot.companions.length, examples: catalog.examples.length, equivalentToolCalls: calls, httpResponses: responses.length, maxResponseBytes: Math.max(...responses.map(r => r.bytes)), sessions: false, checks: ['initialization', 'discovery', 'search pagination', 'every complete document', 'every companion resource', 'every complete example', 'verified static skill', 'content and provenance parity', 'ecosystem resource and tool parity', ...(websiteEcosystem ? ['website/MCP ecosystem revision, every served guide digest and canonical MCP guide bytes'] : []), 'version mismatch', 'invalid inputs', 'HTTP methods', 'Origins', 'body size including streaming'] };
  } finally { await Promise.allSettled(clients.map(c => c.close())); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const verifyWebsiteEcosystem = process.argv.includes('--verify-website-ecosystem');
  const args = process.argv.slice(2).filter(arg => arg !== '--verify-website-ecosystem');
  if (!(args.length === 1 || (args.length === 3 && args[1] === '--revision' && /^[a-f0-9]{40}$/.test(args[2])))) {
    throw new Error('Usage: node scripts/verify-mcp.mjs <MCP endpoint URL> [--revision SHA] [--verify-website-ecosystem]');
  }
  const result = await verifyMcp(args[0], args[2], { verifyWebsiteEcosystem, siteOrigin: process.env.SITE_ORIGIN });
  await mkdir(new URL('../output/', import.meta.url), { recursive: true });
  await writeFile(new URL('../output/mcp-verification.json', import.meta.url), JSON.stringify(result, null, 2)+'\n');
  console.log(JSON.stringify(result, null, 2));
}
