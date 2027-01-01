import { escapeHtml as escape } from '../scripts/html.mjs';
import additionalGuides from './ecosystem-additional-guides.json' with { type: 'json' };
import { runnableExampleRecord } from './ecosystem-examples.mjs';

// Site-authored guidance, not part of the version-pinned package docs corpus.
// A tested pattern is not a published adapter or a full compatibility claim.
export const recipes = [
  {
    id: 'zag', title: 'Headless controls with Zag', packageId: 'zag', detailUrl: '/ecosystem/zag/',
    evidence: 'browser-tested-subset', evidenceLabel: 'Browser-tested pattern',
    versions: { '@zag-js/vanilla': '1.50.0', '@zag-js/combobox': '1.50.0', '@zag-js/menu': '1.50.0', '@zag-js/dialog': '1.50.0', 'marionette': '5.3.0', '@mnjs/html': '2.0.0', '@mnjs/data': '5.3.0' },
    keywords: ['headless UI', 'combobox', 'dialog', 'menu', 'keyboard', 'focus', 'async options'],
    summary: 'Use Zag for control behavior and accessibility props; let a Marionette View own the markup, state and resource lifetime.',
    install: 'npm install @zag-js/vanilla@1.50.0 @zag-js/combobox@1.50.0',
    code: `import { View } from 'marionette';
import { Port } from './zag-port.js';

// Excerpt: supply createContext when constructing the View.
const ProjectPicker = View.extend({
  initialize() {
    const ctx = this.ctx = this.getOption('createContext')();
    ctx.view = this;
    ctx.ports = ctx.definition.specs(ctx)
      .map(spec => new Port(spec, ctx));
    ctx.render = () => this.render();
  },
  templateContext() { return { ctx: this.ctx }; },
  template: ({ ctx }) => ctx.template(),
  onAttach() {
    for (const port of this.ctx.ports) port.start();
  },
  onRender() { this.ctx.refresh(); this.ctx.output(); },
  onBeforeDetach() {
    this.ctx.cancelPending();
    for (const port of this.ctx.ports) port.stop();
  },
  onBeforeDestroy() {
    for (const port of this.ctx.ports) port.stop();
    this.ctx.stop();
  },
});`,
    ownership: [
      'Supply a createContext factory when constructing the View (new ProjectPicker({ createContext })); configure the renderer and construct a separate context for each View. The Port uses VanillaMachine, connect, normalizeProps and spreadProps; it starts one machine, subscribes, refreshes existing bindings on render and releases replaced DOM parts.',
      'Locate elements with app-owned markers (e.g. data-pilot-part). Let Zag own its generated data-part, IDs, ARIA attributes and events; do not make the template a competing writer.',
      'Stop on detach and destroy, not only destroy. Abort superseded async work and ignore late completions by current request identity, even when transport cancellation is ignored.'
    ],
    tested: 'Controlled Chromium 158 browser fixtures with Zag 1.50.0: direct View and optional thin lifecycle wrapper passed the same nine exploratory groups per arm (six training, three dialog/combobox holdout); separate detach/reattach and ID checks also passed. No wrapper advantage was demonstrated in that historical comparison. The current runnable was separately checked for keyboard and pointer selection, literal and disabled options, retained detach and reattach, stale input generations, and retired listener cleanup.',
    limit: 'Exact-version limitation: menu 1.50.0 closes both submenu and parent on Escape, so the original reference failed that requirement. The exploratory check used ArrowLeft for submenu dismissal and Escape for the root. Nested dialog/combobox Escape passed separately. Not a comprehensive accessibility or multi-browser certification.',
    source: { url: '/ecosystem/recipes/source/zag-port.js.txt', label: 'Read the Port helper used by the runnable example (text)' },
    docs: [
      { url: 'https://zagjs.com/guides/framework-adapters', label: 'Zag framework adapter guide' },
      { url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menubar/', label: 'WAI-ARIA menu keyboard pattern' }
    ],
  },
  {
    id: 'virtual', title: 'Virtualize a list with TanStack Virtual', packageId: 'tanstack-virtual', detailUrl: '/ecosystem/tanstack-virtual/',
    evidence: 'browser-tested-subset', evidenceLabel: 'Browser-tested pattern',
    versions: { '@tanstack/virtual-core': '3.22.2', 'marionette': '5.3.0', '@mnjs/html': '2.0.0' },
    keywords: ['virtual scrolling', 'large lists', 'tables', 'measurement', 'stable row IDs', 'reorder'],
    summary: 'The virtualizer calculates the visible range and offsets. A Marionette View owns the scroll viewport, keyed row markup, interactions and cleanup.',
    install: 'npm install @tanstack/virtual-core@3.22.2',
    code: `import { View } from 'marionette';
import { createVirtualController } from './virtual-controller.js';

// Excerpt: shared.virtualOptions supplies the viewport,
// current rows, key: row => row.id, estimateSize and render.
const VirtualList = View.extend({
  ...shared,
  onAttach() {
    this.controller ??= createVirtualController(this.virtualOptions());
    this.controller.start();
  },
  onVirtualUpdate() { this.controller?.update(); },
  onBeforeDetach() { this.stopVirtual(); },
  onBeforeDestroy() { this.stopVirtual(); },
  stopVirtual() {
    this.controller?.stop();
    this.controller = undefined;
  },
});`,
    ownership: [
      'The tested controller uses official Virtualizer, DOM observers and the disposer returned by _didMount(). It connects the current scroll viewport through _willUpdate(), commits visible markup, then measures connected rows.',
      'Render with stable logical IDs: the virtualizer getItemKey and keyed template identify the same record even when it moves. Each measured node must still expose its current positional data-index; do not substitute the logical ID for data-index.',
      'Call virtual:update after records, filtering or sizes change. Stop the controller and cancel scheduled work before detaching/destroying the View; remount once when it attaches.'
    ],
    tested: 'Chromium 158 with TanStack Virtual core 3.22.2: both direct View and optional thin Behavior passed nine vertical groups and five independent horizontal holdout groups per arm (28/28). A separate reorder control measured zero offset error with stable IDs, but an index-key mutation retained a 64 px error and displayed the wrong visible window.',
    limit: 'The tested fixtures used 320 vertical rows and 157 horizontal cards. This is not proof for arbitrary data sizes, every layout or browser, or all accessibility semantics. The exact _didMount/_willUpdate contract is version-sensitive. Recipe first; no standalone adapter advantage demonstrated.',
    source: { url: '/ecosystem/recipes/source/virtual-controller.js.txt', label: 'Read the exact tested virtual controller (text)' },
    docs: [{ url: 'https://tanstack.com/virtual/latest/docs/api/virtualizer#using-the-core-without-a-framework', label: 'Official vanilla virtualizer API' }],
  },
  {
    id: 'better-auth', title: 'Own authentication with Better Auth', packageId: null, detailUrl: '/ecosystem/better-auth/',
    evidence: 'upstream-documented', evidenceLabel: 'Upstream documented · not runtime-tested',
    versions: null,
    keywords: ['authentication', 'auth', 'session', 'login', 'logout', 'cache scope', 'Better Auth'],
    summary: 'Better Auth offers a framework-neutral client for an application-configured server. Marionette can own session-dependent Views without providing its own authentication provider.',
    install: 'npm install better-auth',
    code: `// Application-owned session status; a configured same-origin server is required.
import { Application, View } from 'marionette';
import { html } from '@mnjs/html';
import { createAuthClient } from 'better-auth/client';

// Use the app's existing HTML renderer configuration.
const auth = createAuthClient();
const SessionStatus = View.extend({
  templateContext() { return { status: this.getOption('status') }; },
  template: ({ status }) => html\`<p role="status">\${({
    authenticated: 'Signed in', anonymous: 'Signed out',
    unavailable: 'Session unavailable',
  })[status]}</p>\`,
});

export const SessionApp = Application.extend({
  async prepareStart(_options, { signal }) {
    try {
      const { data, error } = await auth.getSession();
      signal.throwIfAborted();
      if (error) return 'unavailable';
      return data?.session ? 'authenticated' : 'anonymous';
    } catch {
      signal.throwIfAborted();
      return 'unavailable';
    }
  },
  onStart(_app, _options, status) {
    this.showView(new SessionStatus({ status }));
  },
});`,
    ownership: [
      'An Application-owned session boundary should load and retire session state. See Marionette Application preparation for startup; handle errors and reject results from obsolete owners.',
      'The server authorizes protected requests. A navigation guard or hidden View is not authorization. A separate Better Auth server must be implemented and configured.',
      'On account or session change, release current private subscriptions and requests, cached records and Views. Clearing local state is not server session revocation.'
    ],
    tested: 'The official vanilla client, session API and server installation are documented upstream. No version-pinned Marionette/Better Auth runtime fixture or live service test has been performed here.',
    limit: 'Validate startup, denial/expired-session handling, sign-out during held requests, account changes, scope/cache isolation and teardown before adopting the pattern. No generic auth adapter is claimed.',
    docs: [
      { url: 'https://better-auth.com/docs/concepts/client', label: 'Vanilla client' },
      { url: 'https://better-auth.com/docs/installation', label: 'Server installation' },
      { url: 'https://better-auth.com/docs/concepts/session-management', label: 'Session management' },
      { url: '/docs/api/application/', label: 'Marionette Application lifecycle' }
    ],
  },
  ...additionalGuides,
];

const route = '/ecosystem/recipes/';
export const recipeCatalog = recipes.map(({ id, title, packageId, detailUrl, evidence, versions, keywords, source, docs, limit }) => {
  const runnableExample = runnableExampleRecord(id);
  // evidence/versions/limits still describe integration guidance; runnableExample
  // is separate fixture evidence and never promotes upstream-only guide evidence.
  return {
    id, title, packageId, detailUrl, markdownUrl: detailUrl + 'guide.md', url: `${route}#${id}`, evidence, ...(versions ? { versions } : {}),
    keywords, ...(source ? { source } : {}), documentation: docs, limits: limit,
    ...(runnableExample ? { runnableExample } : {}),
  };
});

// Compatibility route only. Each guide lives on its canonical detail page.
export const ecosystemRecipes = {
  title: 'Integration guide links — Marionette ecosystem',
  description: 'Existing integration guide links now point to their individual ecosystem pages.',
  active: 'ecosystem',
  noindex: true,
  body: `<div class="ecosystem-root ecosystem-recipe-page">
    <section class="ecosystem-heading ecosystem-recipe-heading"><div class="ecosystem-hero-pattern" aria-hidden="true"></div><div class="ecosystem-hero-inner">
      <p class="eyebrow">MARIONETTE / ECOSYSTEM</p><h1>Integration guides</h1>
      <p class="ecosystem-intro">Guides now live on their individual library pages.</p>
      <div class="ecosystem-hero-meta"><a href="/ecosystem/">Back to packages</a></div>
    </div></section>
    <nav class="ecosystem-legacy-links" aria-label="Previous integration guide links">
      ${recipes.map(recipe => `<div id="${escape(recipe.id)}"><h2><a href="${escape(recipe.detailUrl)}">${escape(recipe.title)} <span aria-hidden="true">→</span></a></h2></div>`).join('')}
    </nav>
  </div>`,
};

export const recipeMarkdown = '# Integration guide links\n\nEach guide lives at its own detail page. [Package directory](/ecosystem/).\n\n' + recipeCatalog.map(recipe => '- [' + recipe.title + '](' + recipe.detailUrl + ') · [Markdown](' + recipe.markdownUrl + ')').join('\n') + '\n';
