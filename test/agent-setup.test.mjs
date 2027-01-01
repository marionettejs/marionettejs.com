import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('MCP setup is discoverable as the same website-authored guide without changing library provenance', async () => {
  assert.equal(await read('dist/docs/mcp.md'), await read('mcp/README.md'));
  for (const path of ['dist/llms.txt', 'dist/docs/llms.txt', 'dist/docs/agent-start.md']) {
    assert.ok((await read(path)).includes('https://marionettejs.com/docs/mcp.md'), path);
  }
  const page = await read('dist/docs/mcp/index.html');
  assert.match(page, /type="text\/markdown" href="\/docs\/mcp.md"/);
  assert.match(page, /local, read-only stdio server/);
  assert.match(page, /https:\/\/mcp\.marionettejs\.com\/mcp/);
  const agents = await read('dist/docs/agents.md');
  assert.match(agents, /Local contract lookup/);
  assert.equal(await read('dist/docs/markdown/docs/agents.md'), await read('content/library-docs/docs/agents.md'));
  assert.ok((await read('dist/docs/index.html')).includes('href="/docs/mcp/"'));
  assert.ok((await read('dist/sitemap.xml')).includes('https://marionettejs.com/docs/mcp/'));
  const corpus = JSON.parse(await read('dist/docs/corpus.json'));
  assert.equal(corpus.documents.some(doc => doc.markdownUrl === 'https://marionettejs.com/docs/mcp.md'), false,
    'Website tooling instructions must not claim the library snapshot source revision');
  const coverage = JSON.parse(await read('dist/docs/coverage.json'));
  assert.ok(coverage.limitations.some(limit => limit.includes('website-authored MCP setup guide')));
});

test('website-authored ecosystem recipes are discoverable without joining the package corpus', async () => {
  const index = await read('dist/llms.txt');
  assert.ok(index.includes('https://marionettejs.com/ecosystem/catalog.json'));
  assert.ok(index.includes('https://marionettejs.com/ecosystem/recipes/#zag'));
  const docsIndex = await read('dist/docs/llms.txt');
  assert.doesNotMatch(docsIndex, /\/ecosystem\/recipes\//);
  const corpus = JSON.parse(await read('dist/docs/corpus.json'));
  assert.ok(corpus.documents.every(doc => !doc.url.includes('/ecosystem/') && !doc.markdownUrl.includes('/ecosystem/')));
  const page = await read('dist/ecosystem/recipes/index.html');
  const catalog = JSON.parse(await read('dist/ecosystem/catalog.json'));
  for (const recipe of catalog.recipes) assert.ok(page.includes(`id="${recipe.id}"`));
  for (const detail of catalog.details) {
    assert.ok(index.includes('https://marionettejs.com' + detail.url));
    assert.ok(!docsIndex.includes(detail.url));
    const detailPage = await read('dist' + detail.url + 'index.html');
    assert.ok(detailPage.includes('data-ecosystem-detail'));
    assert.ok(detailPage.includes('id="installation"'));
  }
  const markdown = await read('dist/ecosystem/recipes/recipes.md');
  assert.match(markdown, /Each guide lives at its own detail page/);
  assert.doesNotMatch(markdown, /```/);
  for (const detail of catalog.details) {
    assert.ok(index.includes('https://marionettejs.com' + detail.markdownUrl));
    assert.ok((await read('dist' + detail.markdownUrl)).includes('[Canonical guide](' + detail.url + ')'));
  }
  assert.equal(await read('dist/ecosystem/recipes/source/zag-port.js.txt'), await read('site/ecosystem/recipes/source/zag-port.js.txt'));
  assert.equal(await read('dist/ecosystem/recipes/source/virtual-controller.js.txt'), await read('site/ecosystem/recipes/source/virtual-controller.js.txt'));
});

test('ecosystem discovery is linked without changing versioned API corpus', async () => {
  for (const path of ['dist/llms.txt', 'dist/docs/llms.txt', 'dist/docs/agent-start.md']) {
    const text = await read(path);
    for (const artifact of ['catalog.json', 'index.md', 'revision.json'])
      assert.ok(text.includes('https://marionettejs.com/ecosystem/' + artifact), path);
  }
  const entrypoint = await read('dist/docs/agent-start/index.html');
  assert.match(entrypoint, /href="https:\/\/marionettejs\.com\/ecosystem\/catalog\.json"/);
  assert.match(await read('dist/docs/llms.txt'), /Ecosystem guides are discovery aids, updated independently/);
  const corpus = JSON.parse(await read('dist/docs/corpus.json'));
  assert.equal(corpus.documents.some(doc => new URL(doc.markdownUrl).pathname.startsWith('/ecosystem/')), false,
    'Website ecosystem guides must not claim the versioned library corpus identity');
});
