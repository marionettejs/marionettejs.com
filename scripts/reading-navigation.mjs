import { createHash } from 'node:crypto';

const hash = value => createHash('sha256').update(value).digest('hex');
const safePath = value => typeof value === 'string' && /^[a-zA-Z0-9._/-]+$/.test(value) && !value.startsWith('/') && !value.split('/').some(part => part === '..' || part === '.' || !part);
const consumerSource = source => safePath(source) && source.endsWith('.md') &&
  (source.startsWith('docs/') || ['packages/test/readme.md', 'packages/test/guide.md', 'packages/html/guide.md'].includes(source));
const reserved = new Set(['index', 'agent-start', 'coverage', 'mcp', 'markdown', 'source', 'bundles']);
const route = value => typeof value === 'string' && /^docs(?:\/[a-z0-9-]+)*$/.test(value) && !reserved.has(value.split('/')[1]);
const label = value => typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 200 && !/[\u0000-\u001f\u007f]/.test(value);

export function navigationEntries(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('DOCS_SYNC_NAVIGATION: Expected a nonempty navigation array.');
  const sources = new Set(), routes = new Set();
  return entries.map(page => {
    if (!page || Object.keys(page).sort().join() !== 'route,section,source,title' ||
        !consumerSource(page.source) || !route(page.route) || !label(page.title) || !label(page.section) ||
        sources.has(page.source) || routes.has(page.route)) throw new Error('DOCS_SYNC_NAVIGATION: Invalid schema, source, route, label or duplicate.');
    sources.add(page.source); routes.add(page.route);
    return { source: page.source, route: page.route, title: page.title, section: page.section };
  });
}

export function checkNavigation(previous, incoming) {
  const before = navigationEntries(previous), after = navigationEntries(incoming);
  for (const page of before) {
    if (after.find(item => item.source === page.source)?.route !== page.route) throw new Error(`DOCS_SYNC_NAVIGATION: Removed or moved ${page.source}; review route and archive boundaries manually.`);
  }
  return after;
}

// The publication file is the sync's sole writable artifact. New guides carry
// their immutable base text here; subsequent reading edits use the usual merge.
export function syncedSupplementalPages(publication) {
  const pages = publication.supplementalPages === undefined ? [] : publication.supplementalPages;
  if (!Array.isArray(pages)) throw new Error('Invalid synced supplemental pages.');
  for (const page of pages) {
    const { markdown, sha256, sourceRevision, ...navigation } = page;
    navigationEntries([navigation]);
    if (page.route === 'docs' || typeof markdown !== 'string' || !/^[a-f0-9]{40}$/.test(sourceRevision) ||
        !/^[a-f0-9]{64}$/.test(sha256) || hash(markdown) !== sha256) throw new Error('Invalid synced supplemental provenance.');
  }
  return pages;
}

export function readingNavigation(pages, publication) {
  if (publication.navigation === undefined) return pages;
  const entries = navigationEntries(publication.navigation);
  const bySource = new Map(pages.map(page => [page.source, page]));
  const ordered = entries.map(entry => {
    const page = bySource.get(entry.source);
    if (!page || page.route !== entry.route) throw new Error(`DOCS_SYNC_NAVIGATION: Unmaterialized or moved ${entry.source}.`);
    bySource.delete(entry.source);
    return { ...page, ...entry };
  });
  return [...ordered, ...bySource.values()];
}
