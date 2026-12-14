import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { checkNavigation, readingNavigation, syncedSupplementalPages } from '../reading-navigation.mjs';
export { checkNavigation } from '../reading-navigation.mjs';

export const repositoryName = 'marionettejs/marionettejs.com';
export const prefix = `/repos/${repositoryName}`;
export const owner = repositoryName.split('/')[0];
export const publicationPath = 'content/docs-publication-edits.json';
export const branch = 'automation/library-docs-sync';
export const hash = value => createHash('sha256').update(value).digest('hex');
export const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).trimEnd();
function sourceAt(repository, revision, source) {
  // Reject symlinks, executable files, submodules and trees even when git show
  // could return their bytes. This importer only accepts ordinary text blobs.
  const object = git(repository, 'ls-tree', revision, '--', source);
  if (!object) throw new Error(`DOCS_SYNC_SOURCE: Cannot read ${source} at ${revision}.`);
  if (!/^100644 blob [a-f0-9]{40}\t/.test(object)) throw new Error(`DOCS_SYNC_MODE: Expected a regular non-executable file: ${source}.`);
  const result = spawnSync('git', ['show', `${revision}:${source}`], { cwd: repository, maxBuffer: 16 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`DOCS_SYNC_SOURCE: Cannot read ${source} at ${revision}.`, { cause: result.error });
  const text = result.stdout.toString('utf8');
  if (!Buffer.from(text, 'utf8').equals(result.stdout)) throw new Error(`DOCS_SYNC_SOURCE: Expected UTF-8 text: ${source}.`);
  return text;
}

export async function mergeText(current, base, incoming, label) {
  if (current === base || current === incoming) return incoming;
  if (incoming === base) return current;
  const directory = await mkdtemp(join(tmpdir(), 'docs-merge-'));
  try {
    await Promise.all([current, base, incoming].map((text, i) => writeFile(join(directory, String(i)), text)));
    const result = spawnSync('git', ['merge-file', '-p', ...[0, 1, 2].map(i => join(directory, String(i)))], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    if (result.status !== 0) throw new Error(`DOCS_SYNC_CONFLICT: Review publication edits for ${label}; no sync was published.`);
    return result.stdout;
  } finally { await rm(directory, { recursive: true, force: true }); }
}

// Read Git objects, never execute library code or copy its distributable assets.
export async function syncPublication({ repository, revision, manifest, pages, publication }) {
  if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error('DOCS_SYNC_REVISION: Expected an exact commit.');
  if (manifest.sourceDirty || publication.packageVersion !== manifest.packageVersion) throw new Error('DOCS_SYNC_ARCHIVE: Review the npm import first.');
  const sources = new Set(pages.map(page => page.source));
  for (const edit of publication.edits) {
    if (!sources.has(edit.source)) throw new Error(`DOCS_SYNC_EDIT: Unknown publication source ${edit.source}.`);
  }
  const result = structuredClone(publication);
  const changed = [];
  for (const page of pages) {
    // A pending branch is data, not an authority for new canonical source bytes.
    // Check the immutable supplemental base even when the latest source did not
    // change, or a later reading edit records a different revision.
    if (page.sourceRevision) {
      if (!/^[a-f0-9]{40}$/.test(page.sourceRevision) || hash(page.markdown) !== page.sha256 ||
          hash(sourceAt(repository, page.sourceRevision, page.source)) !== page.sha256) throw new Error(`DOCS_SYNC_PROVENANCE: Supplemental base differs for ${page.source}.`);
      if (spawnSync('git', ['merge-base', '--is-ancestor', page.sourceRevision, revision], { cwd: repository }).status !== 0) throw new Error(`DOCS_SYNC_HISTORY: Supplemental base is not an ancestor for ${page.source}.`);
    }
    const edits = result.edits.filter(edit => edit.source === page.source);
    const revisions = [...new Set(edits.map(edit => edit.sourceRevision).filter(Boolean))];
    if (revisions.length > 1) throw new Error(`DOCS_SYNC_PROVENANCE: Multiple revisions for ${page.source}.`);
    const previousRevision = revisions[0] || page.sourceRevision || manifest.sourceRevision;
    if (!/^[a-f0-9]{40}$/.test(previousRevision) || spawnSync('git', ['merge-base', '--is-ancestor', previousRevision, revision], { cwd: repository }).status !== 0) throw new Error(`DOCS_SYNC_HISTORY: ${page.source} is not based on an ancestor of the requested source.`);
    const base = sourceAt(repository, previousRevision, page.source);
    const incoming = sourceAt(repository, revision, page.source);
    if (edits.some(edit => edit.sourceSha256 && edit.sourceSha256 !== hash(base))) throw new Error(`DOCS_SYNC_PROVENANCE: Source hash differs for ${page.source}.`);
    if (base === incoming) continue;
    let current = page.markdown;
    for (const edit of edits) {
      if (!edit.before || current.split(edit.before).length !== 2) throw new Error(`DOCS_SYNC_EDIT: Ambiguous publication edit for ${page.source}.`);
      current = current.replace(edit.before, () => edit.after);
    }
    const after = await mergeText(current, base, incoming, page.source);
    result.edits = result.edits.filter(edit => edit.source !== page.source);
    result.edits.push({ source: page.source, sourceRevision: revision, sourceSha256: hash(incoming), readingSha256: hash(after), before: page.markdown, after });
    changed.push(page.source);
  }
  return { publication: result, changed };
}

export function syncNavigation({ repository, revision, previous, incoming, pages, publication }) {
  const entries = checkNavigation(previous, incoming);
  const result = structuredClone(publication);
  const sources = new Map(pages.map(page => [page.source, page]));
  for (const entry of entries) {
    const page = sources.get(entry.source);
    if (page) {
      if (page.route !== entry.route) throw new Error(`DOCS_SYNC_NAVIGATION: Route collision for ${entry.source}.`);
      continue;
    }
    if (pages.some(page => page.route === entry.route) || entry.route === 'docs') throw new Error('DOCS_SYNC_NAVIGATION: New route collides with an existing page.');
    const markdown = sourceAt(repository, revision, entry.source);
    (result.supplementalPages ||= []).push({ ...entry, sourceRevision: revision, sha256: hash(markdown), markdown });
  }
  // Ignore serialization/key-order differences, but retain real label/order edits.
  const normalize = entries => entries.map(({ source, route, title, section }) => ({ source, route, title, section }));
  if (JSON.stringify(normalize(previous)) !== JSON.stringify(entries)) {
    result.navigation = entries;
    result.navigationRevision = revision;
  }
  syncedSupplementalPages(result);
  return result;
}

export async function branchReview(api, head) {
  if (!head) return null;
  const pulls = [];
  for (let page = 1; ; page++) {
    const batch = await api(`${prefix}/pulls?state=all&head=${owner}:${branch}&base=main&per_page=100&sort=created&direction=desc&page=${page}`);
    pulls.push(...batch);
    if (batch.length < 100) break;
  }
  const open = pulls.filter(pr => pr.state === 'open');
  if (open.length > 1) throw new Error('DOCS_SYNC_PRS: Expected at most one open sync PR.');
  const pr = open[0] || pulls.filter(pr => pr.state === 'closed' && pr.head.sha === head).sort((a, b) => b.number - a.number)[0];
  if (!pr || pr.head.sha !== head) throw new Error('DOCS_SYNC_BRANCH_REVIEW: Branch has unreviewed changes; review it manually.');
  let lifecycle = null;
  for (let page = 1; ; page++) {
    const events = await api(`${prefix}/issues/${pr.number}/events?per_page=100&page=${page}`);
    for (const event of events) {
      if (['closed', 'reopened'].includes(event.event)) lifecycle = Math.max(lifecycle || 0, event.id);
    }
    if (events.length < 100) break;
  }
  return { number: pr.number, state: pr.state, head, lifecycle };
}

export async function mergeBranchPublication({ root, main, head, review, bytes }) {
  // A closed PR is not a pending publication edit. Its ref is still retained
  // for optimistic publication checks and non-force ancestry preservation.
  if (!head) return bytes;
  const base = git(root, 'merge-base', main, head);
  const files = git(root, 'diff', '--name-only', base, head).split('\n').filter(Boolean);
  if (files.some(file => file !== publicationPath)) throw new Error('DOCS_SYNC_BRANCH: Sync branch contains other changes; review it manually.');
  if (review?.state !== 'open') return bytes;
  return mergeText(bytes, sourceAt(root, base, publicationPath), sourceAt(root, head, publicationPath), publicationPath);
}

async function githubRead(path) {
  const response = await fetch(`https://api.github.com${path}`, { headers: {
    Accept: 'application/vnd.github+json',
    ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {})
  } });
  if (!response.ok) throw new Error(`DOCS_SYNC_REVIEW: Cannot read branch PR state (HTTP ${response.status}).`);
  return response.json();
}

export async function prepare({ root, repository, api = githubRead }) {
  const { readSnapshot, readSupplementalPages } = await import('../library-docs.mjs');
  const { manifest, pages: archivedPages } = await readSnapshot(resolve(root, 'content/library-docs'));
  const revision = git(repository, 'rev-parse', 'HEAD');
  console.log(`Documentation sync website ${git(root, 'rev-parse', 'HEAD')}; library ${revision}.`);
  const main = git(root, 'rev-parse', 'HEAD');
  const remoteBranch = `refs/remotes/origin/${branch}`;
  const old = spawnSync('git', ['rev-parse', '--verify', remoteBranch], { cwd: root, encoding: 'utf8' });
  const head = old.status === 0 ? old.stdout.trim() : null;
  const review = await branchReview(api, head);
  let bytes = await readFile(resolve(root, publicationPath), 'utf8');
  bytes = await mergeBranchPublication({ root, main, head, review, bytes });
  const current = JSON.parse(bytes);
  const navigationRevision = current.navigationRevision || manifest.sourceRevision;
  if (!/^[a-f0-9]{40}$/.test(navigationRevision) || spawnSync('git', ['merge-base', '--is-ancestor', navigationRevision, revision], { cwd: repository }).status !== 0) throw new Error('DOCS_SYNC_HISTORY: Navigation requires an exact ancestor commit.');
  const baselineNavigation = JSON.parse(sourceAt(repository, navigationRevision, 'docs-site/navigation.json'));
  const incomingNavigation = JSON.parse(sourceAt(repository, revision, 'docs-site/navigation.json'));
  const selected = [...archivedPages, ...await readSupplementalPages(resolve(root, 'content/supplemental-docs'), archivedPages, syncedSupplementalPages(current))];
  const navigated = syncNavigation({ repository, revision, previous: baselineNavigation, incoming: incomingNavigation, pages: selected, publication: current });
  const pages = readingNavigation([...archivedPages, ...await readSupplementalPages(resolve(root, 'content/supplemental-docs'), archivedPages, syncedSupplementalPages(navigated))], navigated);
  const { publication, changed } = await syncPublication({ repository, revision, manifest, pages, publication: navigated });
  const next = `${JSON.stringify(publication, null, 2)}\n`;
  const original = sourceAt(root, main, publicationPath);
  await mkdir(resolve(root, 'output/docs-sync'), { recursive: true });
  await writeFile(resolve(root, 'output/docs-sync/state.json'), JSON.stringify({ main, head, review, revision, changed, sha256: hash(next), changedFromMain: next !== original }));
  await writeFile(resolve(root, publicationPath), next);
  console.log(`Documentation sync ${revision}: ${changed.length} changed reading copies.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3) throw new Error('Usage: node scripts/docs-sync/prepare.mjs /path/to/library');
  await prepare({ root: resolve(import.meta.dirname, '../..'), repository: resolve(process.argv[2]) });
}
