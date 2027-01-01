import entries from './ecosystem.json' with { type: 'json' };
import { readFileSync } from 'node:fs';
import { escapeHtml as escape } from '../scripts/html.mjs';
import { colorMarkup, coloredParts, javascriptParts } from '../site/assets/code-colors.js';
import { recipes } from './ecosystem-recipes.mjs';
import { integrationExample, runnableExampleMarkdown } from './ecosystem-examples.mjs';
import { categories } from './ecosystem.mjs';

// Site-authored integration detail, independent from versioned package docs.
// Use the existing evidence records. Additional examples below are excerpts,
// not complete starters or new tested compatibility claims.
const instructions = {
  zag: {
    lead: 'Headless controls with explicit View ownership.',
    steps: [
      {
        title: 'Choose a machine and own its markup',
        text: 'Start with the combobox. Import the machine from @zag-js/combobox and use the vanilla framework adapter. Your View renders the label, input, control, listbox and options; use application-owned selectors such as data-picker-input. Bind the complete set of generated props for your machine, not just the input.',
      },
      {
        title: 'Prepare the View-local binding',
        text: 'Save the linked tested Port helper as zag-port.js if adapting the exact fixture pattern. It accepts a machine/connect descriptor, props factory, and parts(api, context) function returning element/props pairs. The context supplies the View element, bindings/metrics and linked machine operations. The helper includes fixture instrumentation; adapt these application-owned pieces rather than treating it as a standalone package.',
        source: true,
      },
      {
        title: 'Bind and release at the View boundary',
        text: 'Keep one context per View. This is the tested direct lifecycle excerpt; ctx.template, ctx.definition.specs, ctx.refresh and ctx.output represent the application-specific markup and binding descriptors. The linked Port implements the actual start/update/refresh/stop behavior.',
        code: true,
      },
    ],
    optional: 'For the nested menu and dialog examples, add @zag-js/menu@1.50.0 and @zag-js/dialog@1.50.0. The combobox installation above intentionally does not install unrelated machines.',
  },
  virtual: {
    lead: 'Measured, keyed lists and grids without framework-specific UI bindings.',
    steps: [
      {
        title: 'Give the View a scroll viewport',
        text: 'Render a scrollable container and a relatively positioned sizer that represents total virtual size. Render only the returned items; their DOM positions come from each item.start, and the sizer size comes from totalSize. The View, not the virtualizer, owns row markup and interactions.',
      },
      {
        title: 'Configure the tested controller',
        text: 'Save the linked virtual-controller.js.txt helper as virtual-controller.js. Supply the current scroll element, current row snapshot, stable record key, size estimate and render callback. The callback commits markup and returns the connected row elements so the virtualizer can measure them. Here is an illustrative options contract; renderRows is your application-owned renderer.',
        source: true,
        snippet: [
          'virtualOptions() {',
          '  return {',
          '    getScrollElement: () => this.el.querySelector(".viewport"),',
          '    getRows: () => this.rows,',
          '    key: row => row.id,',
          '    estimateSize: () => 48,',
          '    overscan: 2,',
          '    render: ({ rows, items, totalSize }) =>',
          '      this.renderRows(rows, items, totalSize),',
          '  };',
          '}',
        ].join('\n'),
      },
      {
        title: 'Start, update and stop with the owner',
        text: 'Use the same controller for vertical or horizontal scrolling. The tested direct View excerpt below assumes shared contains the application-owned markup and virtualOptions. Dispatch virtual:update when the row set, order or size-affecting content changes.',
        code: true,
      },
    ],
  },
  'better-auth': {
    name: 'Better Auth',
    lead: 'An application-owned session boundary backed by a configured auth server.',
    source: 'https://github.com/better-auth/better-auth',
    terms: 'https://raw.githubusercontent.com/better-auth/better-auth/main/packages/better-auth/package.json',
    steps: [
      {
        title: 'Set up your server first',
        text: 'Follow Better Auth’s official server installation and framework integration for your chosen backend and database. Configure the auth endpoint and origins for your application before initializing the client. The browser client alone does not implement authentication or authorize API requests.',
      },
      {
        title: 'Read the current session in your Application',
        text: 'The documented vanilla client can be used without a React or Vue dependency. This upstream API example assumes a correctly configured same-origin Better Auth server; it is not a complete login implementation or a Marionette-tested example.',
        code: true,
      },
      {
        title: 'Handle session transitions explicitly',
        text: 'In Application startup distinguish signed-out, loading, unavailable/error and authenticated states. Expose only the session information needed by Views; keep the server as the authority for protected requests. On sign-out or account replacement, stop private feature owners and invalidate old work before activating the new scope. Follow Better Auth’s documented sign-out and session semantics; a local cache clear is not revocation.',
      },
    ],
  },
};
const helperSources = {
  zag: readFileSync(new URL('../site/ecosystem/recipes/source/zag-port.js.txt', import.meta.url), 'utf8'),
  virtual: readFileSync(new URL('../site/ecosystem/recipes/source/virtual-controller.js.txt', import.meta.url), 'utf8'),
};
const link = (url, label) => '<a href="' + escape(url) + '">' + escape(label) + '</a>';
const color = (text, language) => language === 'js'
  ? colorMarkup(javascriptParts(text))
  : colorMarkup(coloredParts(text, [...text.matchAll(/\bnpm\b|--?[a-z][\w-]*/g)].map(match => ({ start: match.index, end: match.index + match[0].length, type: match[0][0] === '-' ? 'operator' : 'builtin' }))));
const codeBlock = (text, language, id, label) => `<div class="ecosystem-detail-code docs-prose" data-ecosystem-code>
  <div class="ecosystem-code-bar"><span>${escape(label)}</span><button type="button" data-copy-ecosystem-code aria-label="Copy ${escape(label.toLowerCase())}" hidden>Copy</button><span class="ecosystem-copy-status" role="status" aria-live="polite"></span></div>
  <pre tabindex="0" aria-label="${escape(label)}"><code id="${escape(id)}" class="language-${language}">${color(text, language)}</code></pre>
</div>`;
const toc = (className = '', hasSource = false) => `<nav class="${className}" aria-label="On this page"><p>On this page</p><a href="#installation">Installation</a><a href="#usage">Usage</a>${hasSource ? '<a href="#helper-source">Full helper source</a>' : ''}<a href="#ownership">Ownership and cleanup</a><a href="#evidence">Evidence and limits</a></nav>`;

function detailPage(recipe) {
  const info = instructions[recipe.id] || recipe;
  const helper = helperSources[recipe.id];
  const runnable = integrationExample(recipe.id);
  const record = entries.find(entry => entry.id === recipe.packageId);
  const name = record?.name || info.name;
  const category = record && categories.find(item => item.id === record.category && item.id !== 'core');
  const categoryUrl = category ? '/ecosystem/?category=' + category.id + '#category-' + category.id : '/ecosystem/';
  const categoryName = category?.name || 'Ecosystem';
  const source = record?.source || info.guideSource || info.source;
  const terms = record?.terms || info.guideTerms || info.terms;
  const official = [...recipe.docs];
  if (record?.url && !official.some(item => item.url === record.url)) official.unshift({ url: record.url, label: 'Official documentation' });
  const links = [...official, { url: source, label: 'Source repository' }, { url: terms, label: 'License information' }];
  links.push({ url: recipe.detailUrl + 'guide.md', label: 'Markdown guide' });
  return {
    url: recipe.detailUrl,
    title: name + ' — Marionette ecosystem',
    description: recipe.summary,
    active: 'ecosystem',
    ecosystemDetail: true,
    ecosystemMarkdown: recipe.detailUrl + 'guide.md',
    body: `<div class="ecosystem-root ecosystem-detail-page" data-ecosystem-detail>
      <div class="ecosystem-detail-header">
        <nav class="ecosystem-breadcrumb" aria-label="Breadcrumb">${link('/ecosystem/', 'Ecosystem')}<span aria-hidden="true">/</span>${record?.category === 'core' ? '' : link(categoryUrl, categoryName) + '<span aria-hidden="true">/</span>'}<span aria-current="page">${escape(name)}</span></nav>
        <header><h1>${escape(name)}</h1><p class="ecosystem-detail-lead">${escape(info.lead)}</p><p class="ecosystem-detail-description">${escape(recipe.summary)}</p></header>
        <p class="ecosystem-detail-shortcuts">${link(categoryUrl, '← Back to ' + categoryName)}</p>
      </div>
      <div class="ecosystem-detail-layout">
        <article class="ecosystem-detail-main">
          ${toc('ecosystem-detail-mobile-toc', Boolean(helper))}
          <section id="installation"><h2>Installation</h2><p>${recipe.packageId ? 'Add the dependency to your existing Marionette application.' : 'Follow the upstream host or server setup instructions, then add the dependency.'}</p>${codeBlock(recipe.install, 'sh', recipe.id + '-install', 'Installation command')}${info.optional ? '<p>' + escape(info.optional) + '</p>' : ''}</section>
          <section id="usage"><h2>Usage</h2>${info.steps.map((step, index) => `<section class="ecosystem-detail-step"><h3><span class="ecosystem-step-number" aria-hidden="true">${index + 1}.</span> ${escape(step.title)}</h3><p>${escape(step.text)}</p>${step.source && recipe.source ? '<p class="ecosystem-source-inline">' + link('#helper-source', 'View the full tested helper below') + '</p>' : ''}${step.snippet ? codeBlock(step.snippet, 'js', recipe.id + '-options', 'Controller options') : ''}${step.code ? codeBlock(recipe.code, 'js', recipe.id + '-example', 'Usage example') : ''}</section>`).join('')}</section>
          ${runnable ? `<section id="runnable-example"><h2>Try the complete example</h2>${runnable}</section>` : ''}
          ${helper ? `<section id="helper-source"><h2>Full helper source</h2><p>The exact helper from the stated browser fixture, including its fixture-specific instrumentation. Adapt the application-owned context and markup to your project.</p>${codeBlock(helper, 'js', recipe.id + '-helper', 'Full helper source')}<p class="ecosystem-source-inline"><a href="${escape(recipe.source.url)}" download>Download source (.txt)</a></p></section>` : ''}
          <section id="ownership"><h2>Ownership and cleanup</h2><ul>${recipe.ownership.map(note => '<li>' + escape(note) + '</li>').join('')}</ul></section>
          <details id="evidence" class="ecosystem-detail-evidence"><summary>Evidence and limits</summary>${recipe.versions ? `<p>Tested in the stated browser fixture with ${escape(Object.entries(recipe.versions).map(([name, version]) => name + '@' + version).join(', '))}.</p>` : ''}<p>${escape(recipe.tested)}</p><p>${escape(recipe.limit)}</p></details>
        </article>
        <aside class="ecosystem-detail-rail">
          ${toc('ecosystem-detail-toc', Boolean(helper))}
          <section class="ecosystem-detail-meta"><h2>Links</h2><ul>${links.map(item => '<li>' + link(item.url, item.label) + '</li>').join('')}</ul></section>
          <p class="ecosystem-detail-note">Website-authored guidance. See the version-pinned Marionette package documentation for the exact View and Application contracts.</p>
        </aside>
      </div>
    </div>`,
  };
}
export const ecosystemDetailPages = recipes.map(detailPage);
export const ecosystemDetailRoutes = ecosystemDetailPages.map(page => page.url);

// Per-guide machine companion, rendered from the same records and exact source bytes.
export const ecosystemDetailMarkdown = recipes.map(recipe => {
  const info = instructions[recipe.id] || recipe;
  const helper = helperSources[recipe.id];
  const runnable = runnableExampleMarkdown(recipe.id);
  const fence = (language, text) => '```' + language + '\n' + text + (text.endsWith('\n') ? '' : '\n') + '```\n';
  const body = '# ' + recipe.title + '\n\n[Canonical guide](' + recipe.detailUrl + ')\n\n' + recipe.summary + '\n\n## Installation\n\n' + fence('sh', recipe.install) + (info.optional ? '\n' + info.optional + '\n' : '') + '\n## Usage\n\n' + info.steps.map(step => '### ' + step.title + '\n\n' + step.text + '\n\n' + (step.snippet ? fence('js', step.snippet) : '') + (step.code ? fence('js', recipe.code) : '')).join('\n') + (helper ? '\n## Full helper source\n\n' + fence('js', helper) + '\n[Exact source text](' + recipe.source.url + ')\n' : '') + runnable + '\n## Ownership and cleanup\n\n' + recipe.ownership.map(note => '- ' + note).join('\n') + '\n\n## Integration guidance evidence and limits\n\n' + recipe.evidenceLabel + '.' + (runnable ? ' The runnable example has separate verification above.' : '') + '\n\n' + recipe.tested + '\n\n' + recipe.limit + '\n\n' + recipe.docs.map(doc => '- [' + doc.label + '](' + doc.url + ')').join('\n') + '\n';
  return { url: recipe.detailUrl + 'guide.md', body };
});
