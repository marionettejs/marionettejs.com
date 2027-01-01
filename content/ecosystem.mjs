import entries from './ecosystem.json' with { type: 'json' };
import brands from './ecosystem-brands.json' with { type: 'json' };
import { directoryIdentifier } from './ecosystem-identifiers.mjs';
import { categoryMemberships, validCategoryMemberships } from './ecosystem-categories.mjs';
import { escapeHtml as escape } from '../scripts/html.mjs';
import { recipeCatalog } from './ecosystem-recipes.mjs';

export const categories = [
  { id: 'core', name: 'Marionette packages' },
  { id: 'ui', name: 'UI components' },
  { id: 'rendering', name: 'Rendering & DOM' },
  { id: 'styling', name: 'CSS & design' },
  { id: 'headless-ui', name: 'Headless UI' },
  { id: 'forms', name: 'Forms & inputs' },
  { id: 'editors', name: 'Editors' },
  { id: 'tables', name: 'Tables & virtualization' },
  { id: 'data', name: 'Data & state' },
  { id: 'routing', name: 'Routing & navigation' },
  { id: 'visualization', name: 'Charts & maps' },
  { id: 'interaction', name: 'Interaction & motion' },
  { id: 'utilities', name: 'Utilities' },
  { id: 'testing', name: 'Testing & tooling' },
];

export const modes = {
  companion: 'Marionette package',
  css: 'CSS / HTML',
  'web-component': 'Web component',
  imperative: 'DOM integration',
  headless: 'Headless JavaScript',
  library: 'JavaScript library',
  bridge: 'Adapter / bridge',
  tooling: 'Developer tooling',
};

export const evidenceKinds = {
  'marionette-docs': 'Marionette documented',
  example: 'Marionette example',
  'upstream-docs': 'Upstream documented',
};
export const ownershipKinds = { marionette: 'Marionette-maintained', upstream: 'Upstream project', community: 'Community integration' };

function validUrl(value) {
  if (typeof value !== 'string' || /[\s\\]/.test(value)) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try { return new URL(value).protocol === 'https:' && !new URL(value).username && !new URL(value).password; }
  catch { return false; }
}

export function validateEntries(records) {
  const seen = new Set();
  for (const record of records) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.id) || seen.has(record.id)) throw new Error(`Duplicate or invalid ecosystem ID: ${record.id}`);
    seen.add(record.id);
    for (const field of ['name', 'description', 'license']) {
      if (typeof record[field] !== 'string' || !record[field].trim()) throw new Error(`${record.id}: missing ${field}`);
    }
    if (!validCategoryMemberships(record, id => categories.some(category => category.id === id))) throw new Error(`${record.id}: invalid category membership`);
    if (!Object.hasOwn(modes, record.mode) || !Object.hasOwn(evidenceKinds, record.evidence?.kind) || !Object.hasOwn(ownershipKinds, record.ownership)) throw new Error(`${record.id}: invalid integration mode or evidence status`);
    if (!validUrl(record.terms)) throw new Error(`${record.id}: invalid terms link`);
    if (!validUrl(record.url) || !validUrl(record.source) || !validUrl(record.evidence?.url) ||
        typeof record.evidence?.label !== 'string' || !record.evidence.label.trim() ||
        !/^\d{4}-\d{2}-\d{2}$/.test(record.evidence?.checked) || Number.isNaN(Date.parse(record.evidence.checked))) {
      throw new Error(`${record.id}: missing source or evidence`);
    }
    if (record.example && (!validUrl(record.example.url) || typeof record.example.label !== 'string' || !record.example.label.trim())) throw new Error(`${record.id}: invalid example`);
    if (record.evidence.kind === 'example' && !record.example) throw new Error(`${record.id}: example evidence needs an example link`);
    if (['imperative', 'web-component', 'bridge'].includes(record.mode) && (typeof record.cleanup !== 'string' || !record.cleanup.trim())) throw new Error(`${record.id}: integration needs an ownership/cleanup note`);
    if (record.lifecycle) throw new Error(`${record.id}: retired or lifecycle-marked projects do not belong in the current ecosystem`);
    if (record.keywords && (!Array.isArray(record.keywords) || !record.keywords.every(keyword => typeof keyword === 'string'))) throw new Error(`${record.id}: invalid keywords`);
  }
  return records;
}

const rows = validateEntries(entries);
export const catalogJson = { schemaVersion: 1, categories, modes, evidenceKinds, ownershipKinds, entries: rows, recipes: recipeCatalog, details: recipeCatalog.map(recipe => ({ recipeId: recipe.id, packageId: recipe.packageId, url: recipe.detailUrl, markdownUrl: recipe.markdownUrl })) };
const recipesByPackage = new Map(recipeCatalog.filter(recipe => recipe.packageId).map(recipe => [recipe.packageId, recipe]));
const arrow = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12 12 4M6 4h6v6"/></svg>';
const chevron = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 4 4 4-4 4"/></svg>';
const link = (url, text, subject = '') => `<a${subject ? ` aria-label="${escape(text + ' for ' + subject)}"` : ''} href="${escape(url)}">${escape(text)}${url.startsWith('https:') ? ' ' + arrow : ''}</a>`;
const sorted = records => [...records].sort((a, b) => a.name.localeCompare(b.name, 'en'));
// Preserve capability search over the same metadata without displaying it on the cards.
const searchTerms = record => [
  ...(record.keywords || []), record.install, record.integration, record.cleanup,
  record.caveat, record.license, record.evidence.label, record.example?.label,
  modes[record.mode], ownershipKinds[record.ownership], evidenceKinds[record.evidence.kind],
].filter(Boolean).join(' ');
// Family marks are intentional, and unverified marks get a neutral token.
const directoryName = record => record.id === 'storybook' ? 'Storybook' : record.name;
const brandFor = record => record.id === 'storybook' ? brands.storybook : record.ownership === 'marionette' ? brands.marionette :
  ['tanstack-query-core', 'tanstack-form', 'tanstack-table', 'tanstack-virtual'].includes(record.id) ? brands.tanstack : ['lit', 'lit-html'].includes(record.id) ? brands.lit : brands[record.id];
const libraryMark = record => {
  const brand = brandFor(record);
  const image = (path, variant = '') => `<img src="${path}" alt="" width="24" height="24" loading="lazy"${variant ? ` data-card-variant="${variant}"` : ''}>`;
  if (brand) return `<span class="ecosystem-library-mark" aria-hidden="true"${brand.cardTone ? ` data-card-tone="${brand.cardTone}"` : ''}${brand.cardWide ? ' data-card-wide' : ''}${brand.cardLightSurface ? ' data-card-light-surface' : ''}>${brand.cardDark ? image(brand.cardDark.path, 'dark') + image(brand.path, 'light') : image(brand.path)}</span>`;
  return `<span class="ecosystem-library-mark ecosystem-generated-mark" aria-hidden="true" data-surface="generated" data-generated-mark="${record.id}" data-identifier-category="${record.category}">${directoryIdentifier(record.id)}</span>`;
};
// The clear-glass ring stays on the dark site surface. Use the same verified
// dark artwork and monochrome contrast as cards, not a pale tile behind it.
const marks = Object.values(brands).filter(brand => brand.carousel !== false)
  .map(brand => ({ path: brand.cardDark?.path || brand.path,
    surface: brand.cardTone === 'black' ? 'monochrome' : brand.cardTone === 'dark-mono' ? 'white-mono' : brand.cardLightSurface ? 'light-circle' : 'dark' }));
const brandStage = `<div class="ecosystem-brand-stage" data-ecosystem-brands data-brand-marks="${escape(JSON.stringify(Object.fromEntries(marks.map(({path,surface}) => [path,surface]))))}">
  <div class="ecosystem-brand-ring" aria-hidden="true">${marks.slice(0,5).map(({path,surface}) => `<div class="ecosystem-brand-tile" data-brand-tile data-surface="${surface}"><img src="${path}" alt="" width="39" height="39"></div>`).join('')}</div>
</div>`;
const card = record => `<article class="ecosystem-card" data-ecosystem-card data-ecosystem-id="${record.id}" data-ecosystem-categories="${categoryMemberships(record).join(' ')}" data-keywords="${escape(searchTerms(record))}">
  <a class="ecosystem-guide-link" href="${escape(recipesByPackage.get(record.id).detailUrl)}" aria-label="View guide for ${escape(directoryName(record))}" aria-describedby="description-${record.id}">
    <div class="ecosystem-card-title">${libraryMark(record)}<h3>${escape(directoryName(record))}</h3></div>
    <p class="ecosystem-description" id="description-${record.id}">${escape(record.description)}</p>
    <span class="ecosystem-guide-arrow" aria-hidden="true">${chevron}</span>
  </a>
</article>`;

// Core and umbrella adapter package remain discoverable via their canonical guides and machine catalog; list the libraries they integrate instead.
const listedRows = rows.filter(record => !['marionette', 'mnjs-adapters'].includes(record.id));
const usedCategories = categories.filter(category => listedRows.some(record => categoryMemberships(record).includes(category.id)));
const categoryLink = (id, name, count) => `<a data-ecosystem-category="${id}" href="${id === 'all' ? '/ecosystem/#catalog' : `?category=${id}#category-${id}`}"${id === 'all' ? ' aria-current="true"' : ''}><span>${escape(name)}</span><span class="ecosystem-category-count">${count}</span></a>`;
const guideFeatured = ['mnjs-router', 'mnjs-formkit', 'storybook'].map(id => rows.find(record => record.id === id)).filter(Boolean).map(record => `<a class="ecosystem-feature" href="${escape(recipesByPackage.get(record.id)?.detailUrl || record.example?.url || record.evidence.url)}"><strong>${escape(directoryName(record))}</strong><span aria-hidden="true">${!recipesByPackage.has(record.id) && (record.example?.url?.startsWith('https:') || (!record.example && record.evidence.url.startsWith('https:'))) ? arrow : chevron}</span></a>`).join('');

export const ecosystem = {
  title: 'Marionette ecosystem — libraries, tools and integrations',
  description: 'Explore libraries and tools that work alongside Marionette, from official packages to documented integration paths and examples.',
  active: 'ecosystem',
  body: `
<div class="ecosystem-root" data-ecosystem>
  <section class="ecosystem-heading" aria-labelledby="ecosystem-title">
    <div class="ecosystem-hero-pattern" aria-hidden="true"></div>
    <div class="ecosystem-hero-inner">
      <p class="eyebrow"><span class="ecosystem-dot" aria-hidden="true"></span> MARIONETTE ECOSYSTEM</p>
      <h1 id="ecosystem-title">Build with <em>what fits.</em></h1>
      <p class="ecosystem-intro">Discover what works with Marionette.</p>
      ${brandStage}
      <p class="ecosystem-brand-count">${listedRows.length} libraries and tools</p>
      <form class="ecosystem-search" data-ecosystem-search hidden><label for="ecosystem-query">Search the ecosystem</label><div class="ecosystem-search-field"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5" stroke-linecap="round"/></svg><input type="search" id="ecosystem-query" placeholder="Search packages…" autocomplete="off"><button type="reset" data-ecosystem-reset>Reset</button></div></form>
      <div class="ecosystem-hero-meta"><span>${usedCategories.length} categories</span><span aria-hidden="true">·</span><a href="#contribute">Suggest a package ${chevron}</a><span aria-hidden="true">·</span><a href="/ecosystem/catalog.json">JSON catalog</a></div>
    </div>
  </section>
  <div class="ecosystem-page">
    <div class="ecosystem-layout">
      <aside class="ecosystem-toolbar">
        <div class="ecosystem-toolbar-heading"><p class="ecosystem-side-label">Categories</p><button class="ecosystem-brand-pause" data-brand-pause type="button" aria-label="Pause motion" title="Pause motion" hidden><svg data-pause-icon viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 3v10m4-10v10"/></svg><svg data-resume-icon viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true" focusable="false" hidden><path d="m5 3 8 5-8 5z"/></svg></button></div>
        <nav class="ecosystem-categories" aria-label="Browse by category">${categoryLink('all', 'All packages', listedRows.length)}${usedCategories.map(category => categoryLink(category.id, category.name, listedRows.filter(record => categoryMemberships(record).includes(category.id)).length)).join('')}</nav>
        <div class="ecosystem-sidebar-note"><p class="ecosystem-side-label">About the ecosystem</p><p>Packages bearing the Marionette mark are maintained by Marionette. Other projects are independent. Recognizable project marks identify libraries; other symbols are directory-created identifiers, not vendor logos or endorsements. Each guide has setup, documentation and evidence. Packages can appear in more than one category; All shows each once.</p><a href="#contribute">Selection criteria ${chevron}</a><br><a href="/assets/ecosystem-brands/NOTICE.txt">Logo credits ${chevron}</a></div>
      </aside>
      <div class="ecosystem-results">
        ${guideFeatured ? `<section class="ecosystem-featured" data-ecosystem-featured aria-label="Marionette guides and examples"><div class="ecosystem-feature-heading"><h2>Start with Marionette</h2><span>Guides &amp; demos</span></div><div class="ecosystem-feature-grid">${guideFeatured}</div><p class="ecosystem-app-guides">Application guides: ${recipeCatalog.filter(recipe => !recipe.packageId).map(recipe => link(recipe.detailUrl, recipe.id === 'better-auth' ? 'Better Auth' : 'Astro')).join(' · ')}</p></section>` : ''}
        <div class="ecosystem-results-head"><h2 class="ecosystem-results-title">Browse packages</h2><div class="ecosystem-results-controls"><p class="ecosystem-count" role="status" aria-live="polite" aria-atomic="true" data-ecosystem-count>${listedRows.length} entries</p><div class="ecosystem-view-switch" data-ecosystem-view-switch role="group" aria-label="Display layout" hidden><button type="button" data-ecosystem-view="cards" aria-pressed="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="0.5"/><rect x="9" y="2" width="5" height="5" rx="0.5"/><rect x="2" y="9" width="5" height="5" rx="0.5"/><rect x="9" y="9" width="5" height="5" rx="0.5"/></svg> Cards</button><button type="button" data-ecosystem-view="list" aria-pressed="false"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" aria-hidden="true"><path d="M5 3h9M5 8h9M5 13h9M2 3h1M2 8h1M2 13h1"/></svg> List</button></div></div></div>
        <div id="catalog">${usedCategories.map(category => {
          const records = sorted(listedRows.filter(record => record.category === category.id));
          const secondary = sorted(listedRows.filter(record => record.category !== category.id && categoryMemberships(record).includes(category.id)));
          const secondaryLinks = secondary.length ? `<noscript><div class="ecosystem-secondary"><p>Also in this category</p><ul>${secondary.map(record => `<li>${link(recipesByPackage.get(record.id).detailUrl, directoryName(record))}</li>`).join('')}</ul></div></noscript>` : '';
          return `<section class="ecosystem-category" id="category-${category.id}" data-ecosystem-group="${category.id}"><div class="ecosystem-category-title"><h2>${escape(category.name)}</h2><span aria-hidden="true" data-ecosystem-group-count>${records.length}</span></div><div class="ecosystem-grid">${records.map(card).join('')}</div>${secondaryLinks}</section>`;
        }).join('')}</div>
        <p class="ecosystem-empty" data-ecosystem-empty hidden><strong>No matching entries.</strong><span>Try another search or category, or reset the filters.</span></p>
      </div>
    </div>
  <section class="ecosystem-contribute" id="contribute"><p class="eyebrow">OPEN SOURCE / CONTRIBUTE</p><h2>What belongs here?</h2><p>Maintained libraries and tools with a documented integration path, not an arbitrary list of JavaScript packages.</p><ul>
    <li>Choose currently maintained projects suitable for new development; link the maintained successor instead of a retired package.</li>
    <li>Link the upstream project, its installation instructions, public license or terms, and relevant integration documentation.</li>
    <li>Explain where it connects: CSS/HTML, a web component, a DOM control, a headless API, a bridge, or developer tooling.</li>
    <li>For controls and subscriptions, document who owns setup and cleanup. See <a href="/docs/guides/widgets/">the widget integration guide</a>.</li>
    <li>Separate the maintainer, integration mode and evidence. Claim a Marionette example only with a versioned, reproducible integration, not merely an upstream demo.</li>
  </ul><p class="ecosystem-mark-attribution">Apollo® and Apollo Client® are registered trademarks of Apollo Graph Inc. This site is not endorsed by, affiliated with, or associated with Apollo Graph Inc. <a href="https://www.apollographql.com/trademarks">Trademark policy</a>.</p><p class="ecosystem-mark-attribution">PDF.js logo by Mozilla Foundation, unchanged under <a href="https://creativecommons.org/licenses/by-sa/2.5/">CC BY-SA 2.5</a>. <a href="https://commons.wikimedia.org/wiki/File:Pdf-js_logo.svg">Original artwork</a>. PDF.js is a Mozilla project; no affiliation or endorsement is implied. <a href="https://www.mozilla.org/en-US/foundation/trademarks/policy/">Trademark policy</a>.</p><p>Missing something? Add an entry to <a href="https://github.com/marionettejs/marionettejs.com/blob/main/content/ecosystem.json"><code>content/ecosystem.json</code></a> and open a pull request. <a href="/ecosystem/catalog.json">Browse the catalog as JSON</a>.</p><a class="button" href="https://github.com/marionettejs/marionettejs.com/pulls">Contribute an entry ${arrow}</a></section>
  </div>
</div>`,
};
