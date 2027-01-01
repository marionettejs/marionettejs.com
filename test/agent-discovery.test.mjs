import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, cp, writeFile, rm, symlink } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { Marked } from 'marked';
import { sha256, validateDiscoveryRoutes, bundleGroups } from '../scripts/agent-discovery.mjs';
import { readSnapshot, readSupplementalPages } from '../scripts/library-docs.mjs';
import { readingNavigation, syncedSupplementalPages } from '../scripts/reading-navigation.mjs';
import { publication, publishedMarkdown, validatePublication } from '../scripts/published-docs.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFile(resolve(root, 'dist', path.replace(/^\//, '')), 'utf8');
const parse = async path => JSON.parse(await read(path));

test('corpus retrieval returns exact published Markdown and distinct source identity for every page', async () => {
  const corpus = await parse('docs/corpus.json');
  const { manifest, pages: archivedPages } = await readSnapshot(resolve(root, 'content/library-docs'));
  const pages = readingNavigation([...archivedPages, ...await readSupplementalPages(resolve(root, 'content/supplemental-docs'), archivedPages, syncedSupplementalPages(publication))], publication);
  assert.equal(corpus.schemaVersion, 1);
  assert.equal(corpus.packageVersion, manifest.packageVersion);
  assert.equal(corpus.sourceRevision, manifest.sourceRevision);
  assert.equal(corpus.sourceContentSha256, manifest.contentSha256);
  assert.equal(corpus.sourceDirty, manifest.sourceDirty);
  assert.equal(corpus.publicationEditsSha256, sha256(await read('docs/publication.json')));
  assert.equal(new Set(corpus.documents.map(doc => doc.id)).size, corpus.documents.length);
  for (const doc of corpus.documents) {
    assert.equal(doc.markdown, await read(new URL(doc.markdownUrl).pathname));
    assert.equal(doc.sha256, sha256(doc.markdown));
    assert.equal(doc.sourceSha256, sha256(await read(new URL(doc.sourceUrl).pathname)));
    const html = await read(`${new URL(doc.url).pathname}index.html`);
    assert.ok(html.includes(`href="${new URL(doc.markdownUrl).pathname}"`));
    const source = pages.find(page => page.source === doc.id);
    if (source) {
      const code = markdown => {
        const blocks = [];
        const parser = new Marked();
        parser.walkTokens(parser.lexer(markdown), token => { if (token.type === 'code' || token.type === 'codespan') blocks.push(token.text); });
        return blocks;
      };
      assert.deepEqual(code(doc.markdown), code(publishedMarkdown(source)), doc.id);
    }
  }
  assert.equal(corpus.documents.filter(doc => doc.kind === 'guide').length, pages.length);
  const declaration = JSON.parse(await readFile(new URL('../content/docs-publication-edits.json', import.meta.url), 'utf8'));
  assert.equal(corpus.publication, declaration.status);
  assert.ok(corpus.documents.some(doc => doc.id === 'docs/guides/production.md'));
});

test('root index and task syllabus lead to resolvable version-matched resources', async () => {
  const corpus = await parse('docs/corpus.json');
  for (const path of ['llms.txt', 'docs/llms.txt', 'docs/agent-start.md', 'docs/coverage.md']) {
    const markdown = await read(path);
    assert.ok(markdown.includes(corpus.packageVersion));
    assert.ok(markdown.includes(corpus.sourceRevision));
    const parser = new Marked();
    const urls = [];
    parser.walkTokens(parser.lexer(markdown), token => { if (token.type === 'link') urls.push(new URL(token.href)); });
    for (const url of urls) {
      if (['https://learn.chatgpt.com/docs/build-skills', 'https://code.claude.com/docs/en/discover-plugins', 'https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/plugins-finding-installing', 'https://cursor.com/docs/skills'].includes(url.href)) continue; // External client setup pages are not verified by this local-link test.
      if (url.href === 'https://mcp.marionettejs.com/mcp') continue; // Protocol endpoint, verified with an MCP client.
      assert.equal(url.origin, 'https://marionettejs.com');
      await read(url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
    }
  }
  for (const path of ['index.html', 'why/index.html', 'thanks/index.html', 'docs/index.html', 'docs/agent-start/index.html', 'docs/coverage/index.html']) {
    assert.match(await read(path), /rel="describedby" href="\/llms.txt"/);
  }
});

test('full context and topic bundles include reading copies once with intact code bytes', async () => {
  const corpus = await parse('docs/corpus.json');
  const full = await read('llms-full.txt');
  const bundles = await Promise.all(['start', 'guides', 'integrations', 'reference'].map(name => read(`docs/bundles/${name}.txt`)));
  for (const doc of corpus.documents) {
    assert.ok(full.includes(doc.markdown), doc.id);
    assert.equal(full.split(`Document: ${doc.id}\n`).length - 1, 1);
    assert.equal(bundles.filter(bundle => bundle.includes(`Document: ${doc.id}\n`)).length, 1, doc.id);
  }
});

test('artifact manifest verifies generated bytes and coverage reports its real limits', async () => {
  const manifest = await parse('docs/artifacts.json');
  assert.equal(new Set(manifest.artifacts.map(item => item.path)).size, manifest.artifacts.length);
  assert.ok(manifest.artifacts.some(item => item.path === '/docs/corpus.json'));
  assert.ok(!manifest.artifacts.some(item => item.path === '/docs/artifacts.json'));
  for (const item of manifest.artifacts) {
    const bytes = await readFile(resolve(root, 'dist', `.${item.path}`));
    assert.equal(item.sha256, sha256(bytes), item.path);
    assert.equal(item.bytes, bytes.length, item.path);
  }
  const coverage = await parse('docs/coverage.json');
  assert.equal(coverage.snapshotPages + coverage.supplementalPages, coverage.publishedPages);
  assert.equal(coverage.corpusDocuments, coverage.publishedPages + coverage.diagnostics + 1);
  assert.ok(coverage.checkedLocalLinks > 500);
  assert.deepEqual(coverage.unresolvedLinks, []);
  assert.ok(coverage.limitations.some(value => value.includes('not every API')));
});

test('production headers stay within Cloudflare limits and expose safe retrieval types', async () => {
  const headers = await read('_headers');
  assert.ok(headers.split('\n').filter(line => /^(?:\/|https:)/.test(line)).length <= 100);
  assert.ok(headers.split('\n').every(line => line.length <= 2000));
  assert.ok(headers.includes('/docs/:page.md\n  Content-Type: text/markdown; charset=utf-8'));
  assert.ok(headers.includes('/errors/:code.md\n  Content-Type: text/markdown; charset=utf-8'));
  assert.ok(headers.includes('/docs/:resource.json\n  Content-Type: application/json; charset=utf-8'));
  assert.ok(headers.includes('/llms-full.txt\n  Content-Type: text/plain; charset=utf-8'));
  assert.ok(headers.includes('/ecosystem/:guide/\n  Cache-Control: public, max-age=0, must-revalidate, no-transform'));
  assert.ok(headers.includes('/ecosystem/:guide/guide.md\n  Content-Type: text/markdown; charset=utf-8'));
  assert.ok(headers.includes('/ecosystem/index.md\n  Content-Type: text/markdown; charset=utf-8'));
  assert.ok(headers.includes('/ecosystem/recipes/recipes.md\n  Content-Type: text/markdown; charset=utf-8'));
  assert.ok(headers.includes('/ecosystem/:resource.json\n  Content-Type: application/json; charset=utf-8'));
  assert.doesNotMatch(headers, /^\/ecosystem\/[^\n]*\*[^\n]*$/m);
  assert.doesNotMatch(headers, /^\/ecosystem\/ag-grid\/$/m);
  assert.doesNotMatch(headers, /rel="alternate"/);
  assert.match(headers, /Link: <https:\/\/marionettejs\.com\/llms\.txt>; rel="describedby"/);
  // Actual documents expose verified HTML alternates without advertising
  // nonexistent Markdown for /docs/source/, /docs/markdown/, or /docs/bundles/.
  for (const path of ['docs/api/region', 'errors/MN0001', 'docs/agent-start', 'docs/coverage']) {
    const html = await read(`${path}/index.html`);
    assert.ok(html.includes(`rel="alternate" type="text/markdown" href="/${path}.md"`));
    await read(`${path}.md`);
  }
});


test('llms indexes use level-two sections containing Markdown file lists', async () => {
  for (const path of ['llms.txt', 'docs/llms.txt']) {
    const markdown = await read(path);
    assert.doesNotMatch(markdown, /^### /m);
    const sections = markdown.split(/^## /m).slice(1);
    assert.ok(sections.length > 0, `${path} must contain level-two sections`);
    for (const section of sections) assert.match(section, /^- \[.+?\]\(https:\/\/marionettejs\.com\//m);
  }
  assert.ok((await read('_headers')).includes('/docs/*\n  Link: <https://marionettejs.com/docs/llms.txt>; rel="describedby"'));
});

test('discovery rejects omitted or multiply assigned sections and missing task routes', async () => {
  const { pages: archivedPages } = await readSnapshot(resolve(root, 'content/library-docs'));
  const pages = readingNavigation([...archivedPages, ...await readSupplementalPages(resolve(root, 'content/supplemental-docs'), archivedPages, syncedSupplementalPages(publication))], publication);
  validateDiscoveryRoutes(pages);
  assert.throws(() => validateDiscoveryRoutes([...pages, { route: 'docs/new', section: 'Unassigned' }]), /exactly one bundle/);
  assert.throws(() => validateDiscoveryRoutes(pages, { ...bundleGroups, other: ['Guides'] }), /exactly one bundle/);
  assert.throws(() => validateDiscoveryRoutes(pages.filter(page => page.route !== 'docs/architecture')), /missing documentation: architecture/);
});

test('publication status requires matching clean npm archive evidence', () => {
  const manifest = { packageVersion: '5.0.0-rc.2', channel: 'latest', sourceRevision: 'a'.repeat(40), contentSha256: 'b'.repeat(64), sourceDirty: false };
  const declaration = { packageVersion: manifest.packageVersion, channel: manifest.channel, status: 'release candidate (published on npm)' };
  const installed = { ...manifest, registryArchive: true, integrity: 'sha512-' + Buffer.alloc(64, 1).toString('base64') };
  assert.equal(validatePublication(manifest, declaration, installed), 'latest');
  assert.throws(() => validatePublication(manifest, declaration), /npm archive evidence/);
  for (const change of [{ sourceDirty: true }, { sourceDirty: undefined }, { sourceRevision: 'c'.repeat(40) },
    { packageVersion: '5.0.0-rc.1' }, { contentSha256: 'c'.repeat(64) }, { registryArchive: false },
    { integrity: null }, { integrity: true }, { integrity: 'sha512-evidence' }]) assert.throws(() => validatePublication(manifest, declaration, { ...installed, ...change }), /npm archive evidence/);
  assert.throws(() => validatePublication({ ...manifest, sourceDirty: true }, declaration, installed), /npm archive evidence/);
  assert.throws(() => validatePublication({ ...manifest, sourceDirty: undefined }, declaration, installed), /npm archive evidence/);
  assert.throws(() => validatePublication(manifest, { ...declaration, status: 'stable release (published on npm)' }, installed), /npm archive evidence/);
  assert.equal(validatePublication({ ...manifest, sourceDirty: true }, { ...declaration, status: 'development candidate (local source)' }), 'latest');
  for (const change of [{ packageVersion: '5.0.0-rc.1' }, { channel: 'next' }, { status: 'published' }]) {
    assert.throws(() => validatePublication(manifest, { ...declaration, ...change }, installed), /Review published documentation channel/);
  }
  const stable = { ...manifest, packageVersion: '5.0.0+build-123' };
  assert.equal(validatePublication(stable, { ...declaration, packageVersion: stable.packageVersion, status: 'stable release (published on npm)' },
    { ...installed, packageVersion: stable.packageVersion }), 'latest');
});

test('publication evidence accepts only the exact versioned registry archive', async t => {
  const fixture = await mkdtemp(resolve(tmpdir(), 'marionette-publication-'));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  for (const directory of ['scripts', 'content', 'node_modules/marionette-docs']) await mkdir(resolve(fixture, directory), { recursive: true });
  for (const source of ['scripts/published-docs.mjs', 'scripts/publication-status.mjs']) await cp(resolve(root, source), resolve(fixture, source));
  const manifest = { packageVersion: '5.0.0-rc.2', channel: 'latest', sourceRevision: 'a'.repeat(40), contentSha256: 'b'.repeat(64), sourceDirty: false };
  await writeFile(resolve(fixture, 'content/docs-publication-edits.json'), JSON.stringify({ packageVersion: manifest.packageVersion, channel: manifest.channel, status: 'release candidate (published on npm)', edits: [] }));
  await writeFile(resolve(fixture, 'node_modules/marionette-docs/package.json'), JSON.stringify({ version: manifest.packageVersion }));
  await writeFile(resolve(fixture, 'node_modules/marionette-docs/docs-manifest.json'), JSON.stringify(manifest));
  await symlink(resolve(root, 'node_modules/marked'), resolve(fixture, 'node_modules/marked'), 'dir');
  const { publishedChannel } = await import(pathToFileURL(resolve(fixture, 'scripts/published-docs.mjs')));
  const lock = { version: manifest.packageVersion, resolved: 'https://registry.npmjs.org/marionette/-/marionette-5.0.0-rc.2.tgz',
    integrity: 'sha512-' + Buffer.alloc(64, 1).toString('base64') };
  const writeLock = value => writeFile(resolve(fixture, 'package-lock.json'), JSON.stringify({ packages: { 'node_modules/marionette-docs': value } }));
  await writeLock(lock);
  assert.equal(publishedChannel(manifest), 'latest');
  for (const change of [{ resolved: 'https://registry.npmjs.org/marionette/5.0.0-rc.2' },
    { resolved: 'https://registry.npmjs.org/marionette/-/marionette-5.0.0-rc.1.tgz' },
    { resolved: lock.resolved + '?other=archive' }, { version: '5.0.0-rc.1' }]) {
    await writeLock({ ...lock, ...change });
    assert.throws(() => publishedChannel(manifest), /npm archive evidence/);
  }
});
