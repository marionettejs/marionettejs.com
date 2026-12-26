import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, mkdir, cp, readFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { prepare, syncPublication, syncNavigation, git, hash, checkNavigation, branchReview, mergeBranchPublication } from '../scripts/docs-sync/prepare.mjs';
import { readingNavigation, syncedSupplementalPages } from '../scripts/reading-navigation.mjs';
import { publish } from '../scripts/docs-sync/publish.mjs';

async function fixture(t) {
  const repository = await mkdtemp(join(tmpdir(), 'docs-sync-test-'));
  t.after(() => rm(repository, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }));
  git(repository, 'init', '-q');
  // Commits must not leave detached Git maintenance writing into a disposed fixture.
  git(repository, 'config', 'maintenance.auto', 'false');
  git(repository, 'config', 'gc.auto', '0');
  git(repository, 'config', 'user.name', 'Documentation test');
  git(repository, 'config', 'user.email', 'test@example.invalid');
  await mkdir(join(repository, 'docs'));
  const markdown = '# Guide\n\nRelease wording.\n\nMore context.\n\nOld instruction.\n';
  async function commit(text) {
    await writeFile(join(repository, 'docs/guide.md'), text);
    git(repository, 'add', '.'); git(repository, 'commit', '-qm', 'docs: update guide');
    return git(repository, 'rev-parse', 'HEAD');
  }
  const sourceRevision = await commit(markdown);
  return { repository, commit, markdown, manifest: { sourceRevision, sourceDirty: false, packageVersion: '1.0.0' }, pages: [{ source: 'docs/guide.md', markdown }], publication: { packageVersion: '1.0.0', edits: [{ source: 'docs/guide.md', before: 'Release wording.', after: 'Published wording.' }] } };
}

test('sync preserves publication wording and archive, coalesces subsequent changes, and is repeatable', async t => {
  const f = await fixture(t);
  const original = structuredClone(f.manifest);
  let upstream = f.markdown.replace('Old instruction.', 'New instruction.');
  let revision = await f.commit(upstream);
  const first = await syncPublication({ ...f, revision });
  assert.deepEqual(first.changed, ['docs/guide.md']);
  assert.match(first.publication.edits[0].after, /Published wording/);
  assert.match(first.publication.edits[0].after, /New instruction/);
  assert.equal(first.publication.edits[0].sourceSha256, hash(upstream));
  assert.equal(first.publication.edits[0].before, f.markdown);
  const repeated = await syncPublication({ ...f, revision, publication: first.publication });
  assert.deepEqual(repeated.changed, []);
  assert.deepEqual(repeated.publication, first.publication);
  upstream += '\nAnother instruction.\n';
  revision = await f.commit(upstream);
  const second = await syncPublication({ ...f, revision, publication: first.publication });
  assert.equal(second.publication.edits.length, 1);
  assert.equal(second.publication.edits[0].sourceRevision, revision);
  assert.deepEqual(f.manifest, original);
});

test('unrelated and skill-only changes produce no publication churn', async t => {
  const f = await fixture(t);
  await writeFile(join(f.repository, 'SKILL.md'), 'Unreleased skill');
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'docs: skill only');
  const result = await syncPublication({ ...f, revision: git(f.repository, 'rev-parse', 'HEAD') });
  assert.deepEqual(result, { publication: f.publication, changed: [] });
});

test('conflicting publication edits fail without modifying inputs', async t => {
  const f = await fixture(t);
  const original = structuredClone(f.publication);
  const revision = await f.commit(f.markdown.replace('Release wording.', 'Incompatible upstream wording.'));
  await assert.rejects(syncPublication({ ...f, revision }), /DOCS_SYNC_CONFLICT/);
  assert.deepEqual(f.publication, original);
});

test('missing sources, ambiguous edits, dirty archives and invalid revisions stop the sync', async t => {
  const f = await fixture(t);
  const revision = await f.commit(f.markdown + '\nChange.\n');
  await assert.rejects(syncPublication({ ...f, revision: 'master' }), /DOCS_SYNC_REVISION/);
  await assert.rejects(syncPublication({ ...f, revision, manifest: { ...f.manifest, sourceDirty: true } }), /DOCS_SYNC_ARCHIVE/);
  await assert.rejects(syncPublication({ ...f, revision, publication: { ...f.publication, edits: [{ source: 'docs/guide.md', before: 'absent', after: 'x' }] } }), /DOCS_SYNC_EDIT/);
  await assert.rejects(syncPublication({ ...f, revision, pages: [...f.pages, { source: 'docs/missing.md', markdown: '' }] }), /DOCS_SYNC_SOURCE/);
});

function remote({ existing = false, race = false } = {}) {
  const requests = [];
  const content = JSON.stringify({ edits: [{ sourceRevision: 'c'.repeat(40) }] });
  const state = { main: 'a'.repeat(40), head: existing ? 'b'.repeat(40) : null, revision: 'c'.repeat(40), sha256: hash(content), changedFromMain: true };
  state.review = existing ? { number: 7, state: 'open', head: state.head, lifecycle: null } : null;
  const api = async (path, method = 'GET', body) => {
    requests.push({ path, method, body });
    if (path.endsWith('/git/ref/heads/main')) return { object: { sha: race ? 'wrong' : state.main } };
    if (path.includes('/git/ref/heads/automation')) return existing ? { object: { sha: state.head } } : null;
    if (path.includes('/events?')) return [];
    if (path.includes('state=all')) return existing ? [{ number: 7, state: 'open', head: { sha: state.head } }] : [];
    if (path.includes('/pulls?')) return existing ? [{ number: 7 }] : [];
    if (path.includes('/contents/')) return { content: Buffer.from('old').toString('base64') };
    if (path.includes('/git/commits/') && method === 'GET') return { tree: { sha: 'tree' } };
    if (path.includes('/pulls')) return { html_url: 'https://github.com/marionettejs/marionettejs.com/pull/7' };
    return { sha: 'new' };
  };
  return { api, state, content, requests };
}

test('publication creates one ready PR and updates that PR without force, merging or deployment', async () => {
  for (const existing of [false, true]) {
    const f = remote({ existing });
    assert.equal((await publish(f)).status, 'pr');
    const writes = f.requests.filter(r => r.method !== 'GET');
    const pr = writes.find(r => r.path.includes('/pulls'));
    assert.equal(pr.method, existing ? 'PATCH' : 'POST');
    assert.equal(pr.body.draft, undefined);
    assert.ok(writes.every(r => !r.path.includes('/merge') && !r.path.includes('/deploy')));
    if (existing) assert.equal(writes.find(r => r.path.includes('/git/refs')).body.force, false);
  }
});

test('no change, changed refs, or invalid validated hash cannot write to GitHub', async () => {
  const unchanged = remote(); unchanged.state.changedFromMain = false;
  assert.equal((await publish(unchanged)).status, 'unchanged');
  assert.deepEqual(unchanged.requests, []);
  const race = remote({ race: true });
  await assert.rejects(publish(race), /DOCS_SYNC_RACE/);
  assert.ok(race.requests.every(r => r.method === 'GET'));
  const invalid = remote(); invalid.content += 'tampered';
  await assert.rejects(publish(invalid), /DOCS_SYNC_HASH/);
  assert.deepEqual(invalid.requests, []);
});

const guideNavigation = { source: 'docs/guide.md', route: 'docs/guide', title: 'Guide', section: 'Guides' };
const newNavigation = { source: 'docs/forms.md', route: 'docs/forms', title: 'Forms', section: 'Guides' };

test('safe navigation additions, labels, order and JSON key order survive without changing routes', () => {
  const pages = [guideNavigation];
  assert.deepEqual(checkNavigation(pages, [{ section: 'Guides', title: 'Guide', route: 'docs/guide', source: 'docs/guide.md' }]), pages);
  const incoming = [newNavigation, { ...guideNavigation, title: 'Updated guide', section: 'Development tools' }];
  assert.deepEqual(checkNavigation(pages, incoming), incoming);
  assert.deepEqual(readingNavigation([{ ...guideNavigation, markdown: '# Guide' }, { ...newNavigation, markdown: '# Forms' }], { navigation: incoming }).map(page => page.title), ['Forms', 'Updated guide']);
});

test('navigation rejects removals, moves, malformed metadata, unsafe sources and route collisions', () => {
  const pages = [guideNavigation];
  for (const incoming of [[], [{ ...guideNavigation, route: 'docs/moved' }], [newNavigation],
    [...pages, guideNavigation], [...pages, { ...newNavigation, route: guideNavigation.route }],
    [...pages, { ...newNavigation, source: 'docs/../secret.md' }], [...pages, { ...newNavigation, source: 'packages/formkit/internal.md' }],
    [...pages, { ...newNavigation, source: '.github/workflows/run.md' }], [...pages, { ...newNavigation, title: '' }],
    [...pages, { ...newNavigation, section: 'Guides\nFake' }], [...pages, { ...newNavigation, executable: true }],
    ...['docs/index', 'docs/agent-start', 'docs/coverage/child', 'docs/mcp', 'docs/markdown/docs/secret', 'docs/source/x', 'docs/bundles/x', 'docs/manifest.json', 'docs/Guide', 'docs/forms/', '../docs/forms'].map(route => [...pages, { ...newNavigation, route }])]) {
    assert.throws(() => checkNavigation(pages, incoming), /DOCS_SYNC_NAVIGATION/, JSON.stringify(incoming));
  }
  assert.throws(() => readingNavigation(pages, { navigation: [...pages, newNavigation] }), /Unmaterialized/);
  for (const value of [null, false, '', 0, {}]) {
    assert.throws(() => readingNavigation(pages, { navigation: value }), /DOCS_SYNC_NAVIGATION/);
    assert.throws(() => syncedSupplementalPages({ supplementalPages: value }), /supplemental/);
  }
});

test('added guide is source-pinned supplemental data, then uses the normal repeatable reading merge', async t => {
  const f = await fixture(t);
  const markdown = '# Forms\n\nRead [the guide](guide.md).\n';
  await writeFile(join(f.repository, newNavigation.source), markdown);
  const revision = await f.commit(f.markdown);
  const args = { ...f, revision, previous: [guideNavigation], incoming: [newNavigation, guideNavigation], pages: [{ ...guideNavigation, markdown: f.markdown }] };
  const publication = syncNavigation(args);
  const [guide] = syncedSupplementalPages(publication);
  assert.deepEqual(guide, { ...newNavigation, markdown, sourceRevision: revision, sha256: hash(markdown) });
  assert.equal(publication.packageVersion, f.publication.packageVersion);
  assert.equal(publication.navigationRevision, revision);
  assert.equal(f.publication.supplementalPages, undefined);
  const pages = [...args.pages, guide];
  assert.deepEqual(syncNavigation({ ...args, previous: args.incoming, pages, publication }), publication);
  const forged = { ...guide, markdown: '# Forged canonical base\n', sha256: hash('# Forged canonical base\n') };
  await assert.rejects(syncPublication({ ...f, pages: [...args.pages, forged], publication: { ...publication, supplementalPages: [forged] }, revision }), /DOCS_SYNC_PROVENANCE: Supplemental base differs/);
  const updated = markdown + '\nMore form guidance.\n';
  await writeFile(join(f.repository, newNavigation.source), updated);
  const nextRevision = await f.commit(f.markdown);
  const synced = await syncPublication({ ...f, pages, publication, revision: nextRevision });
  assert.deepEqual(synced.changed, [newNavigation.source]);
  assert.equal(synced.publication.edits.find(edit => edit.source === newNavigation.source).after, updated);
  assert.equal(synced.publication.supplementalPages[0].markdown, markdown, 'base source remains immutable');
  assert.deepEqual((await syncPublication({ ...f, pages, publication: synced.publication, revision: nextRevision })).changed, []);
  assert.throws(() => syncedSupplementalPages({ supplementalPages: [{ ...guide, markdown: 'tampered' }] }), /provenance/);
});

test('Git object modes, missing added sources and unselected route collisions stop preparation', async t => {
  const f = await fixture(t);
  const args = { ...f, previous: [guideNavigation], incoming: [guideNavigation, newNavigation], pages: [guideNavigation] };
  assert.throws(() => syncNavigation({ ...args, revision: f.manifest.sourceRevision }), /DOCS_SYNC_SOURCE/);
  await symlink('guide.md', join(f.repository, 'docs/forms.md'));
  let revision = await f.commit(f.markdown);
  assert.throws(() => syncNavigation({ ...args, revision }), /DOCS_SYNC_MODE/);
  await rm(join(f.repository, 'docs/forms.md'));
  await writeFile(join(f.repository, 'docs/forms.md'), '# Forms\n');
  revision = await f.commit(f.markdown);
  git(f.repository, 'update-index', '--chmod=+x', 'docs/forms.md');
  git(f.repository, 'commit', '-qm', 'invalid executable guide');
  revision = git(f.repository, 'rev-parse', 'HEAD');
  assert.throws(() => syncNavigation({ ...args, revision }), /DOCS_SYNC_MODE/);
  assert.throws(() => syncNavigation({ ...args, revision, pages: [...args.pages, { source: 'docs/other.md', route: newNavigation.route }] }), /collides/);
  await writeFile(join(f.repository, 'docs/forms.md'), Buffer.from([0xff]));
  git(f.repository, 'add', 'docs/forms.md'); git(f.repository, 'update-index', '--chmod=-x', 'docs/forms.md');
  git(f.repository, 'commit', '-qm', 'invalid UTF-8 guide');
  assert.throws(() => syncNavigation({ ...args, revision: git(f.repository, 'rev-parse', 'HEAD') }), /DOCS_SYNC_SOURCE: Expected UTF-8/);
});

test('prepare coalesces a pending guide addition before comparing navigation and rejects nonexact baselines', async t => {
  const f = await fixture(t);
  const root = await mkdtemp(join(tmpdir(), 'docs-prepare-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await cp(new URL('../content', import.meta.url), join(root, 'content'), { recursive: true });
  const archivePath = join(root, 'content/library-docs/manifest.json');
  const archive = JSON.parse(await readFile(archivePath));
  const previous = archive.pages.map(({ source, route, title, section }) => ({ source, route, title, section }));
  for (const page of archive.pages) {
    await mkdir(join(f.repository, page.source, '..'), { recursive: true });
    await cp(join(root, 'content/library-docs', page.source), join(f.repository, page.source));
  }
  await mkdir(join(f.repository, 'docs-site'));
  await writeFile(join(f.repository, 'docs-site/navigation.json'), JSON.stringify(previous));
  archive.sourceRevision = await f.commit(f.markdown);
  await writeFile(archivePath, JSON.stringify(archive));
  const path = join(root, 'content/docs-publication-edits.json');
  const publication = { packageVersion: archive.packageVersion, edits: [], navigationRevision: archive.sourceRevision };
  await writeFile(path, JSON.stringify(publication));
  git(root, 'init', '-q'); git(root, 'config', 'user.name', 'Documentation test'); git(root, 'config', 'user.email', 'test@example.invalid');
  git(root, 'add', 'content'); git(root, 'commit', '-qm', 'archive');
  const main = git(root, 'rev-parse', 'HEAD');
  const added = { ...newNavigation, title: 'Forms' };
  await writeFile(join(f.repository, added.source), '# Forms\n');
  await writeFile(join(f.repository, 'docs-site/navigation.json'), JSON.stringify([...previous, added]));
  await f.commit(f.markdown);
  await prepare({ root, repository: f.repository, api: () => assert.fail('No remote branch needs API reads') });
  const first = await readFile(path, 'utf8');
  git(root, 'add', 'content'); git(root, 'commit', '-qm', 'pending guide');
  const head = git(root, 'rev-parse', 'HEAD');
  git(root, 'update-ref', 'refs/remotes/origin/automation/library-docs-sync', head);
  git(root, 'checkout', '--detach', main);
  const api = async path => path.includes('/events?') ? [] : [{ number: 7, state: 'open', head: { sha: head } }];
  await prepare({ root, repository: f.repository, api });
  assert.equal(await readFile(path, 'utf8'), first, 'pending additions are reused without duplication or navigation rollback');
  await prepare({ root, repository: f.repository, api });
  assert.equal(JSON.parse(await readFile(join(root, 'output/docs-sync/state.json'))).changedFromMain, true, 'an unchanged local retry still contains the pending diff against main');
  await writeFile(join(f.repository, added.source), '# Forms updated\n');
  await writeFile(join(f.repository, 'docs-site/navigation.json'), JSON.stringify([...previous, { ...added, title: 'Forms updated' }]));
  await f.commit(f.markdown);
  await prepare({ root, repository: f.repository, api });
  const second = JSON.parse(await readFile(path));
  assert.equal(second.supplementalPages.length, 1);
  assert.equal(second.navigation.at(-1).title, 'Forms updated');
  assert.equal(second.edits.find(edit => edit.source === added.source).after, '# Forms updated\n');
  git(root, 'update-ref', '-d', 'refs/remotes/origin/automation/library-docs-sync');
  await writeFile(path, JSON.stringify({ ...publication, navigationRevision: 'master' }));
  await assert.rejects(prepare({ root, repository: f.repository }), /DOCS_SYNC_HISTORY/);
});

test('routing sync builds and validates independently, rejecting corrupted delivery artifacts', async t => {
  const { validateSync } = await import('../scripts/docs-sync/validate.mjs');
  const root = await mkdtemp(join(tmpdir(), 'docs-validation-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  // Use authored sources only: this test must also work before the first build.
  for (const path of ['content', 'release', 'scripts', 'site', 'mcp', 'tools', 'test', 'package.json', 'package-lock.json']) {
    await cp(new URL(`../${path}`, import.meta.url), join(root, path), { recursive: true });
  }
  await symlink(new URL('../node_modules', import.meta.url).pathname, join(root, 'node_modules'), 'dir');
  const publicationPath = join(root, 'content/docs-publication-edits.json');
  const publication = JSON.parse(await readFile(publicationPath, 'utf8'));
  publication.status = 'development candidate (local source)';
  // Keep one actual editorial title and its matching heading edit so the build
  // also tests a navigation rename on a page with an existing website title.
  const architecture = 'docs/architecture.md';
  const editorial = publication.titles.find(edit => edit.source === architecture);
  const headingEdits = publication.edits.filter(edit => edit.source === architecture);
  publication.edits = [];
  publication.titles = [editorial];
  delete publication.navigation;
  delete publication.supplementalPages;
  const archive = JSON.parse(await readFile(join(root, 'content/library-docs/manifest.json'), 'utf8'));
  const routing = archive.pages.find(page => page.source === 'docs/guides/routing.md');
  const original = await readFile(join(root, 'content/library-docs', routing.source), 'utf8');
  const f = await fixture(t);
  await mkdir(join(f.repository, 'docs/guides'));
  await writeFile(join(f.repository, routing.source), original);
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'docs: routing baseline');
  const previousRevision = git(f.repository, 'rev-parse', 'HEAD');
  await writeFile(join(f.repository, routing.source), original + '\nReview direct navigation alongside browser Back and Forward behavior.\n');
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'docs: clarify routing verification');
  const revision = git(f.repository, 'rev-parse', 'HEAD');
  archive.sourceDirty = false;
  await writeFile(join(root, 'content/library-docs/manifest.json'), JSON.stringify(archive, null, 2) + '\n');
  const update = await syncPublication({ repository: f.repository, revision, manifest: { ...archive, sourceRevision: previousRevision },
    pages: [{ ...routing, markdown: original }], publication });
  publication.edits = [...update.publication.edits, ...headingEdits];
  const added = { source: 'docs/guides/sync-addition.md', route: 'docs/guides/sync-addition', title: 'Added consumer guide', section: 'Guides' };
  await writeFile(join(f.repository, added.source), '# Added consumer guide\n\nRead the [agent workflow](../agents.md).\n');
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'docs: add consumer guide');
  const previous = archive.pages.map(({ source, route, title, section }) => ({ source, route, title, section }));
  Object.assign(publication, syncNavigation({ repository: f.repository, revision: git(f.repository, 'rev-parse', 'HEAD'), previous,
    incoming: [{ ...added, title: 'Consumer guide navigation label' }, ...previous.map(page =>
      page.source === architecture ? { ...page, title: 'Upstream architecture label' } : page)], pages: archive.pages, publication }));
  const content = JSON.stringify(publication, null, 2) + '\n';
  await writeFile(publicationPath, content);
  git(root, 'init', '-q'); git(root, 'config', 'user.name', 'Documentation test');
  git(root, 'config', 'user.email', 'test@example.invalid');
  git(root, 'add', 'content'); git(root, 'commit', '-qm', 'docs: archive fixture');
  // Node skips nested --test runs when this internal runner marker is inherited.
  // These are independent website checks, so require them to actually execute.
  const { NODE_TEST_CONTEXT, ...environment } = process.env;
  const run = (command, args, options) => promisify(execFile)(command, args, { env: environment, ...options });
  for (const script of ['scripts/build-workshop-starter.mjs', 'scripts/build-demo-projects.mjs', 'scripts/build.mjs', 'scripts/build-mcp.mjs']) {
    await run(process.execPath, [script], { cwd: root });
  }
  await run(process.execPath, ['--test', 'test/docs.test.mjs', 'test/agent-discovery.test.mjs', 'test/release.test.mjs'], { cwd: root });
  // The linked dependencies in this fixture change esbuild's source-path comments;
  // runtime bundle identity is checked in the real checkout, outside this fixture.
  const linkChecks = ['--test', '--test-name-pattern=documentation embeds|every built page', 'test/site.test.mjs'];
  await run(process.execPath, linkChecks, { cwd: root });
  assert.ok((await readFile(join(root, 'dist/docs/guides/routing.md'), 'utf8')).includes(`reading source revision ${revision}`));
  const architecturePage = archive.pages.find(page => page.source === architecture);
  const architectureHtml = await readFile(join(root, 'dist', architecturePage.route, 'index.html'), 'utf8');
  assert.ok(architectureHtml.includes(`data-pagefind-meta="title">${editorial.after}</span>`));
  assert.ok(!architectureHtml.includes('Upstream architecture label'));
  const addedHtml = await readFile(join(root, 'dist', added.route, 'index.html'), 'utf8');
  assert.match(addedHtml, /Supplemental guide/);
  assert.match(addedHtml, /<title>Consumer guide navigation label/);
  assert.match(addedHtml, /data-pagefind-meta="title">Consumer guide navigation label/);
  assert.match(addedHtml, /href="\/docs\/agents\/"/);
  assert.ok((await readFile(join(root, 'dist/sitemap.xml'), 'utf8')).includes(`/${added.route}/`));
  assert.ok((await readFile(join(root, 'dist/docs/bundles/guides.txt'), 'utf8')).includes('Added consumer guide'));
  assert.ok(!JSON.parse(await readFile(join(root, 'output/mcp/snapshot.json'))).documents.some(document => document.id === added.source));
  const addedHtmlPath = join(root, 'dist', added.route, 'index.html');
  await writeFile(addedHtmlPath, addedHtml.replace('href="/docs/agents/"', 'href="/docs/agents/#nonexistent-sync-section"'));
  await assert.rejects(run(process.execPath, linkChecks, { cwd: root }), 'broken supplemental fragments must fail the normal site check');
  await writeFile(addedHtmlPath, addedHtml);
  await mkdir(join(root, 'output/docs-sync'));
  await writeFile(join(root, 'output/docs-sync/state.json'), JSON.stringify({ main: git(root, 'rev-parse', 'HEAD'), sha256: hash(content) }));
  await validateSync(root);
  for (const path of ['dist/docs/markdown/docs/agents.md', 'dist/docs/publication.json', 'dist/docs/agents.md', 'dist/docs/markdown/docs/guides/framework-migration.md', `dist/docs/markdown/${added.source}`, 'dist/docs/supplemental-manifest.json', 'output/mcp/snapshot.json']) {
    const original = await readFile(join(root, path));
    await writeFile(join(root, path), '{}');
    await assert.rejects(validateSync(root), { code: 'ERR_ASSERTION' }, path);
    await assert.rejects(readFile(join(root, 'output/docs-sync/validated.json')), /ENOENT/);
    await writeFile(join(root, path), original);
  }
});

test('retrying identical PR content updates no branch and creates no second PR', async () => {
  const f = remote({ existing: true });
  const api = async (path, ...args) => path.includes('/contents/')
    ? { content: Buffer.from(f.content).toString('base64') }
    : f.api(path, ...args);
  await publish({ ...f, api });
  const writes = f.requests.filter(request => request.method !== 'GET');
  assert.equal(writes.length, 1);
  assert.match(writes[0].path, /\/pulls\/7$/);
  assert.equal(writes[0].method, 'PATCH');
});

test('unknown publication sources fail even with no upstream changes', async t => {
  const f = await fixture(t);
  for (const source of ['docs/typo.md', 'skills/marionette/SKILL.md']) {
    await assert.rejects(syncPublication({ ...f, revision: f.manifest.sourceRevision,
      publication: { ...f.publication, edits: [...f.publication.edits, { source, before: 'x', after: 'y' }] } }), /DOCS_SYNC_EDIT: Unknown publication source/);
  }
});

test('main moving during object creation prevents both new and existing branch publication', async () => {
  for (const existing of [false, true]) {
    const f = remote({ existing });
    let mainReads = 0;
    const api = async (path, ...args) => {
      if (path.endsWith('/git/ref/heads/main') && ++mainReads > 1) return { object: { sha: 'moved' } };
      return f.api(path, ...args);
    };
    await assert.rejects(publish({ ...f, api }), /DOCS_SYNC_RACE/);
    assert.equal(mainReads, 2);
    assert.ok(f.requests.some(request => request.path.endsWith('/git/commits') && request.method === 'POST'));
    assert.ok(f.requests.every(request => !request.path.includes('/git/refs') && !(request.path.includes('/pulls') && request.method !== 'GET')));
  }
});

test('only an open exact-head sync PR contributes pending publication edits', async () => {
  const head = 'b'.repeat(40);
  for (const state of ['open', 'closed']) {
    const result = await branchReview(async () => [{ number: 40, state, head: { sha: head } }], head);
    assert.deepEqual(result, { number: 40, state, head, lifecycle: null });
  }
  assert.equal(await branchReview(() => assert.fail('No branch needs no PR lookup'), null), null);
  for (const pulls of [[], [{ number: 40, state: 'closed', head: { sha: 'changed' } }]])
    await assert.rejects(branchReview(async () => pulls, head), /DOCS_SYNC_BRANCH_REVIEW/);
  await assert.rejects(branchReview(async () => [1, 2].map(number => ({ number, state: 'open', head: { sha: head } })), head), /DOCS_SYNC_PRS/);
});

test('a closed sync branch is preserved as ancestry without reapplying its rejected edits', async () => {
  const f = remote({ existing: true });
  f.state.review = { number: 40, state: 'closed', head: f.state.head, lifecycle: null };
  const api = async (path, ...args) => {
    if (path.includes('state=all')) return [{ number: 40, state: 'closed', head: { sha: f.state.head } }];
    if (path.includes('state=open')) return [];
    return f.api(path, ...args);
  };
  await publish({ ...f, api });
  const commit = f.requests.find(request => request.path.endsWith('/git/commits') && request.method === 'POST');
  assert.deepEqual(commit.body.parents, [f.state.head, f.state.main]);
  assert.equal(f.requests.find(request => request.path.includes('/git/refs')).body.force, false);
  const pull = f.requests.find(request => request.path.endsWith('/pulls') && request.method === 'POST');
  assert.match(pull.body.body, /Squash-merge/);
  assert.match(pull.body.body, /Do not enable auto-merge/);
  assert.doesNotMatch(pull.body.body, /Do not merge or deploy automatically/);
});

test('closing or reopening the sync PR after validation prevents publication writes', async () => {
  for (const [prepared, current] of [['open', 'closed'], ['closed', 'open']]) {
    const f = remote({ existing: true });
    f.state.review = { number: 40, state: prepared, head: f.state.head, lifecycle: null };
    const api = async (path, ...args) => path.includes('state=all')
      ? [{ number: 40, state: current, head: { sha: f.state.head } }] : f.api(path, ...args);
    await assert.rejects(publish({ ...f, api }), /DOCS_SYNC_RACE/);
    assert.ok(f.requests.every(request => request.method === 'GET'));
  }
});

test('closed RC1 branch cannot overwrite or conflict with human RC2 publication edits', async t => {
  const f = await fixture(t);
  const path = 'content/docs-publication-edits.json';
  await mkdir(join(f.repository, 'content'));
  await writeFile(join(f.repository, path), '{"version":"rc1","wording":"baseline"}\n');
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'website: RC1 baseline');
  const base = git(f.repository, 'rev-parse', 'HEAD');
  await writeFile(join(f.repository, path), '{"version":"rc1","wording":"rejected automation"}\n');
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'automation: pending RC1 edit');
  const head = git(f.repository, 'rev-parse', 'HEAD');
  git(f.repository, 'checkout', '-q', '--detach', base);
  const bytes = '{"version":"rc2","wording":"human publication edit"}\n';
  await writeFile(join(f.repository, path), bytes);
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'website: reviewed RC2 wording');
  const main = git(f.repository, 'rev-parse', 'HEAD');
  assert.equal(await mergeBranchPublication({ root: f.repository, main, head, bytes, review: { state: 'closed' } }), bytes);
  await assert.rejects(mergeBranchPublication({ root: f.repository, main, head, bytes, review: { state: 'open' } }), /DOCS_SYNC_CONFLICT/);
  assert.equal(await readFile(join(f.repository, path), 'utf8'), bytes);
});

test('a sync PR changing state during object creation cannot update the branch', async () => {
  const f = remote({ existing: true });
  let reviews = 0;
  const api = async (path, ...args) => {
    if (path.includes('state=all') && ++reviews > 1) return [{ number: 7, state: 'closed', head: { sha: f.state.head } }];
    return f.api(path, ...args);
  };
  await assert.rejects(publish({ ...f, api }), /DOCS_SYNC_RACE/);
  assert.ok(f.requests.every(request => !request.path.includes('/git/refs')));
});


test('closed PR selection matches the exact branch head regardless of API order', async () => {
  const head = 'b'.repeat(40);
  const pulls = [{ number: 90, state: 'closed', head: { sha: 'unrelated' } }, { number: 40, state: 'closed', head: { sha: head } }];
  for (const list of [pulls, [...pulls].reverse()]) {
    const review = await branchReview(async path => path.includes('/events?') ? [] : list, head);
    assert.equal(review.number, 40);
  }
});

test('close and reopen at the same head invalidates the prepared PR lifecycle', async () => {
  const f = remote({ existing: true });
  const api = async (path, ...args) => path.includes('/events?')
    ? [{ event: 'closed', id: 100 }, { event: 'reopened', id: 101 }] : f.api(path, ...args);
  await assert.rejects(publish({ ...f, api }), /DOCS_SYNC_RACE/);
  assert.ok(f.requests.every(request => request.method === 'GET'));
});

test('lifecycle pagination observes reopen events beyond the first page', async () => {
  const head = 'b'.repeat(40);
  const api = async path => path.includes('/events?')
    ? (path.endsWith('page=1') ? Array.from({ length: 100 }, (_, id) => ({ event: 'labeled', id })) : [{ event: 'reopened', id: 101 }])
    : [{ number: 40, state: 'open', head: { sha: head } }];
  assert.equal((await branchReview(api, head)).lifecycle, 101);
});

test('closed sync branches still reject unrelated file changes', async t => {
  const f = await fixture(t);
  await mkdir(join(f.repository, 'content'));
  await writeFile(join(f.repository, 'content/docs-publication-edits.json'), '{}');
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'website baseline');
  const main = git(f.repository, 'rev-parse', 'HEAD');
  await writeFile(join(f.repository, 'unrelated.txt'), 'review me');
  git(f.repository, 'add', '.'); git(f.repository, 'commit', '-qm', 'unrelated branch change');
  const head = git(f.repository, 'rev-parse', 'HEAD');
  for (const state of ['open', 'closed'])
    await assert.rejects(mergeBranchPublication({ root: f.repository, main, head, bytes: '{}', review: { state } }), /DOCS_SYNC_BRANCH/);
});


test('PR history pagination finds an exact-head closed PR beyond the first page', async () => {
  const head = 'b'.repeat(40);
  const api = async path => path.includes('/events?') ? [] : path.endsWith('page=1')
    ? Array.from({ length: 100 }, (_, number) => ({ number: number + 100, state: 'closed', head: { sha: 'unrelated' } }))
    : [{ number: 40, state: 'closed', head: { sha: head } }];
  assert.equal((await branchReview(api, head)).number, 40);
});


test('matching bytes reuse an open PR but rebuild a closed branch from current main', async () => {
  for (const reviewState of ['open', 'closed']) {
    const f = remote({ existing: true });
    f.state.review.state = reviewState;
    const api = async (path, ...args) => {
      const result = await f.api(path, ...args);
      if (path.includes('state=all')) return [{ number: 7, state: reviewState, head: { sha: f.state.head } }];
      if (path.includes('state=open') && reviewState === 'closed') return [];
      if (path.includes('/contents/')) return { content: Buffer.from(f.content).toString('base64') };
      return result;
    };
    await publish({ ...f, api });
    const commit = f.requests.find(r => r.path.endsWith('/git/commits') && r.method === 'POST');
    if (reviewState === 'closed') {
      assert.deepEqual(commit.body.parents, [f.state.head, f.state.main]);
      assert.equal(f.requests.find(r => r.path.includes('/git/trees')).body.base_tree, 'tree');
      assert.equal(f.requests.find(r => r.path.includes('/git/refs')).body.force, false);
    } else {
      assert.equal(commit, undefined);
      assert.ok(f.requests.every(r => !r.path.includes('/git/refs')));
    }
  }
});
