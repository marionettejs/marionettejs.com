import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { readSnapshot, readSupplementalPages, deriveMarkdown } from '../scripts/library-docs.mjs';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { loadSnapshot } from '../mcp/load.mjs';
import { publication, readingRevision } from '../scripts/published-docs.mjs';
import { syncedSupplementalPages } from '../scripts/reading-navigation.mjs';
const source = 'docs/guides/framework-migration.md';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('stable migration guide comes from the package and is available through website and MCP', async () => {
  const { manifest, pages } = await readSnapshot('content/library-docs');
  const guide = pages.find(page => page.source === source);
  assert.ok(guide);
  assert.ok(!(await readSupplementalPages('content/supplemental-docs', pages, syncedSupplementalPages(publication))).some(page => page.source === source));
  assert.equal(await read('dist/docs/markdown/' + source), guide.markdown);
  const html = await read('dist/docs/guides/framework-migration/index.html');
  assert.ok(html.includes('Migrate from another UI framework'));
  assert.ok(html.includes(`${manifest.sourceRevision.slice(0, 8)} snapshot.`));
  assert.ok(html.includes(`Reading source: ${readingRevision(guide, manifest)}.`));
  assert.ok(html.includes('href="/docs/manifest.json">Snapshot manifest'));
  for (const path of ['dist/docs/guides/framework-migration.md', 'dist/llms-full.txt', 'dist/docs/bundles/guides.txt']) {
    const text = await read(path);
    assert.ok(text.includes('Inventory behavior before implementation'), path);
    assert.ok(text.includes(manifest.sourceRevision), path);
  }
  assert.ok((await read('dist/docs/llms.txt')).includes('/docs/guides/framework-migration.md'));
  const corpus = JSON.parse(await read('dist/docs/corpus.json'));
  assert.equal(corpus.sourceRevision, manifest.sourceRevision);
  const document = corpus.documents.find(item => item.id === source);
  assert.equal(document.sourceRevision, readingRevision(guide, manifest));
  assert.ok(document.markdown.includes(`base revision ${manifest.sourceRevision};`));
  assert.equal(document.sourceSha256, hash(guide.markdown));
  assert.deepEqual(JSON.parse(await read('dist/docs/manifest.json')), manifest);
  const mcp = await loadSnapshot();
  assert.equal(mcp.provenance.sourceRevision, manifest.sourceRevision);
  const archivedGuide = mcp.documents.find(item => item.id === source);
  assert.equal(archivedGuide.sourceRevision, manifest.sourceRevision);
  assert.equal(archivedGuide.markdown, guide.markdown);
  const client = new Client({ name: 'guide-publication-test', version: '1.0.0' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ['mcp/server.mjs'] }));
  try {
    const response = await client.callTool({ name: 'get_doc', arguments: { path: source, sourceRevision: manifest.sourceRevision, version: manifest.packageVersion, limit: 12000 } });
    assert.notEqual(response.isError, true, JSON.stringify(response.content));
    assert.ok(JSON.stringify(response).includes('Inventory behavior before implementation'));
    const search = await client.callTool({ name: 'search_docs', arguments: { query: 'Migrate framework', sourceRevision: manifest.sourceRevision, version: manifest.packageVersion } });
    assert.notEqual(search.isError, true, JSON.stringify(search.content));
    assert.ok(JSON.stringify(search).includes(source));
  } finally { await client.close(); }
});

test('supplemental sources allow an empty manifest but reject corrupt bytes and archive route collisions', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'supplemental-guide-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const manifestPath = join(directory, 'manifest.json');
  await writeFile(manifestPath, JSON.stringify({ schemaVersion: 1, pages: [] }));
  assert.deepEqual(await readSupplementalPages(directory, []), []);
  const markdown = '# Website-only guide\n';
  const entry = { source, route: 'docs/guides/framework-migration', title: 'Website-only guide', section: 'Guides', sourceRevision: 'a'.repeat(40), sha256: hash(markdown) };
  await mkdir(dirname(join(directory, source)), { recursive: true });
  await writeFile(join(directory, source), markdown);
  const manifest = JSON.stringify({ schemaVersion: 1, pages: [entry] });
  await writeFile(manifestPath, manifest);
  const [guide] = await readSupplementalPages(directory, []);
  assert.equal(guide.markdown, markdown);
  await assert.rejects(readSupplementalPages(directory, [guide]), /Invalid supplemental/);
  await assert.rejects(readSupplementalPages(directory, [{ source: 'docs/other.md', route: guide.route }]), /Invalid supplemental/);
  await writeFile(manifestPath, JSON.stringify({ schemaVersion: 1, pages: null }));
  await assert.rejects(readSupplementalPages(directory, []), /Unsupported supplemental/);
  await writeFile(manifestPath, manifest);
  await writeFile(join(directory, source), '# Changed content\n');
  await assert.rejects(readSupplementalPages(directory, []), /hash mismatch/);
});

test('previous supplemental guides remain immutable archive and MCP documents', async () => {
  const { manifest, pages } = await readSnapshot('content/library-docs');
  assert.equal(manifest.packageVersion, '5.3.0');
  assert.ok((await readSupplementalPages('content/supplemental-docs', pages, syncedSupplementalPages(publication))).every(guide => !pages.some(page => page.source === guide.source)));
  const mcp = await loadSnapshot();
  const worker = JSON.parse(await read('output/mcp/snapshot.json'));
  const corpus = JSON.parse(await read('dist/docs/corpus.json'));
  for (const source of ['packages/test/readme.md', 'packages/test/guide.md', 'packages/html/guide.md', 'docs/packages/formkit.md']) {
    const page = pages.find(page => page.source === source);
    assert.ok(page, source);
    assert.equal(pages.filter(page => page.source === source).length, 1);
    assert.equal(await read(`dist/docs/markdown/${source}`), page.markdown);
    assert.ok(mcp.documents.some(document => document.id === source));
    const markdown = await read(`dist/${page.route}.md`);
    assert.equal(markdown, deriveMarkdown(page, pages, manifest));
    const document = corpus.documents.find(document => document.id === source);
    assert.equal(document.markdown, markdown);
    assert.equal(document.sourceSha256, hash(page.markdown));
    const html = await read(`dist/${page.route}/index.html`);
    assert.doesNotMatch(html, /docs-release">Supplemental guide/);
    assert.ok(html.includes(manifest.packageVersion));
  }
  const formkit = await read('dist/docs/packages/formkit.md');
  assert.match(formkit, /attachFormKit/);
  assert.match(formkit, /updateField/);
  assert.match(formkit, /@mnjs\/formkit` 0\.2\.1/);
  const archivedHtml = await read('dist/docs/markdown/packages/html/guide.md');
  assert.match(archivedHtml, /AsyncDirective/);
  assert.equal(mcp.documents.find(doc => doc.id === 'packages/html/guide.md').markdown, archivedHtml);
  const migration = await read('dist/docs/packages/html-reference.md');
  assert.match(migration, /Moving from HTML 1 to HTML 2/);
  assert.match(migration, /It removes `AsyncDirective`/);
  const html = await read('dist/docs/packages/html.md');
  assert.match(html, /npm install --save-exact @mnjs\/html@2\.0\.0/);
  assert.match(html, /packages\/html\/MIGRATION\.md/);
  assert.doesNotMatch(html, /unpublished package candidate|before packing a local archive|AsyncDirective|asyncAppend|asyncReplace/);
  const guides = JSON.parse(await read('dist/docs/companions.json'));
  for (const name of ['html', 'router']) {
    const guide = guides.find(item => item.packageName === '@mnjs/' + name);
    const markdown = await read('dist/docs/packages/' + name + '.md');
    assert.ok(markdown.includes(`[${guide.packageName}@${guide.packageVersion} source](${guide.markdownUrl})`));
    assert.ok(markdown.includes('[Core 5.3.0 archive](/docs/markdown/'));
  }
  for (const name of ['quick-start', 'agent-start']) {
    assert.match(await read('dist/docs/' + name + '.md'), /npm install [^\n]*@mnjs\/html@2\.0\.0/);
  }
  const reference = await read('dist/docs/packages/test/guide.md');
  for (const markdown of [await read('dist/docs/packages/test.md'), reference]) {
    assert.match(markdown, /skipped start, not cancellation/);
    assert.match(markdown, /Promise returned[\s\S]*?`app\.start\(\)`/);
  }
  assert.doesNotMatch(reference, /github\.com\/marionettejs\/marionette\/(?:tree|blob)\/master\//);
  assert.deepEqual(worker.documents, mcp.documents);
  assert.equal(mcp.provenance.sourceRevision, manifest.sourceRevision);
  assert.equal(mcp.provenance.corpusKind, 'package-artifact');
  assert.deepEqual(JSON.parse(await read('dist/docs/manifest.json')), manifest);
});

test('supplemental package selection rejects unselected package Markdown', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'supplemental-selection-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const entry = { source: 'packages/test/internal.md', route: 'docs/packages/test/internal', title: 'Internal', section: 'Development packages', sourceRevision: 'a'.repeat(40), sha256: hash('# Internal\n') };
  for (const source of ['packages/test/internal.md', 'packages/html/internal.md']) {
    await writeFile(join(directory, 'manifest.json'), JSON.stringify({ schemaVersion: 1, pages: [{ ...entry, source }] }));
    await assert.rejects(readSupplementalPages(directory, []), /Invalid supplemental/);
  }
});
