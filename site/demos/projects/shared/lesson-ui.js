import { View, Region, CollectionView, MnObject } from 'marionette';
import { html } from '@mnjs/html';
import { sections } from './source.js';

const Story = View.extend({
  tagName: 'p',
  className: 'story',
  attributes: {
    role: 'status',
  },
  template: ({ text }) => html`${text}`,
});
const Explanation = View.extend({
  tagName: 'section',
  className: 'lesson-step',
  template: ({ title, excerpts, observation, steps }) => html`
    <small>FOLLOW THE CONNECTION</small><h2>${title}</h2>
    <ol class="cause-chain">${steps.map(step => html`<li>${step}</li>`)}</ol>
    ${excerpts
      .map(excerpt =>
        excerpt
          ? html`
      <section class="source-excerpt" data-source-file="${excerpt.file}" data-source-symbol="${excerpt.symbol}">
        <button class="source-link" data-file="${excerpt.file}" data-symbol="${excerpt.symbol}">${excerpt.file} · ${excerpt.symbol} ↗</button>
        <small class="source-caption">RUNNING SOURCE · LINES ${excerpt.line}–${excerpt.endLine}</small>
        <div class="source-lines"><pre><code>${excerpt.parts.map(({ text, type }) =>
          type ? html`<span class="syntax-${type}">${text}</span>` : text)}</code></pre></div>
      </section>`
          : html`<p class="source-missing">This method was removed or renamed in the running source. Use the source files below to inspect your edit.</p>`,
      )}
    <p>${observation}</p>`,
  ui: {
    source: '.source-link',
  },
  events: {
    'click @ui.source': 'onClickSource',
  },
  onClickSource({ delegateTarget }) {
    sourceSelection = {
      file: delegateTarget.dataset.file,
      symbol: delegateTarget.dataset.symbol,
      requestId: ++sourceRequest,
    };
  },
});
const ObjectBoard = View.extend({
  className: 'object-board',
  template: ({ objects }) =>
    objects
      .map(
        ([name, status, detail]) => html`<section>
    <h3>${name}</h3><strong>${status}</strong><p>${detail}</p></section>`,
      ),
});
const Receipt = View.extend({
  tagName: 'li',
  createState() {
    return {
      observed: null,
    };
  },
  templateContext() {
    return this.getState();
  },
  template: ({ label, observed }) =>
    html`${observed === null ? '○' : observed ? '✓' : '✗'} ${label}`,
  onRender() {
    const observed = this.getState().observed;

    if (observed === null) {
      delete this.el.dataset.result;
    } else {
      this.el.dataset.result = observed ? 'pass' : 'fail';
    }
  },
});
const Receipts = CollectionView.extend({
  tagName: 'ol',
});
const Lesson = View.extend({
  className: 'lesson',
  template: ({ icon, title, introduction, question }) => html`<header class="hero">
    <span class="mascot" aria-hidden="true">${icon}</span>
    <div><div class="kicker">A SMALL EXPERIMENT</div><h1>${title}</h1></div></header>
    ${question ? html`<h2 class="lesson-question">${question}</h2>` : null}
    <p class="lede">${introduction}</p>
    <div class="lesson-layout">
      <div class="lesson-play"><div id="experiment"></div><div class="retired-slot"></div></div>
      <aside class="lesson-explanation" aria-label="Code and consequence"><div class="explanation-slot"></div><div class="story-slot"></div></aside>
    </div>
    <details class="proof" aria-label="Observed evidence">
      <summary>Inspector · objects &amp; checks</summary>
      <p class="fine">Peek under the floorboards. ○ means not tried yet; ✓ means an actual object passed the check.</p>
      <div class="inspector-retired-slot"></div><div class="board-slot"></div><div class="receipts-slot"></div>
    </details>`,
  regions: {
    experiment: '#experiment',
    story: '.story-slot',
    retired: '.retired-slot',
    retiredEvidence: '.inspector-retired-slot',
    explanation: '.explanation-slot',
    board: '.board-slot',
    receipts: '.receipts-slot',
  },
  onRender() {
    this.showChildView('receipts', new Receipts());
    for (const { id, label } of this.model.evidence) {
      const receipt = new Receipt({
        model: {
          label,
        },
      });

      receiptViews.set(id, receipt);
      this.getChildView('receipts').addChildView(receipt);
    }
  },
});
const lifecycle = [];
const checks = new Map();
const views = new Map();
const retiredViews = [];
const receiptViews = new Map();
let lifecycleDropped = 0;
export let lesson;
let sourceSelection,
  sourceRequest = 0;

// Demo instrumentation only: these methods observe ownership; they do not create it.
const observedRegions = new Map();
const objectGroups = new Map();
const demoInspector = {
  observeView(name, view) {
    if (views.has(view)) return view;
    views.set(view, name);
    for (const event of ['render', 'attach', 'detach', 'before:destroy', 'destroy']) {
      view.on(event, () => {
        lifecycle.push(name + ':' + event);
        if (lifecycle.length > 40) {
          lifecycle.shift();
          lifecycleDropped++;
        }
      });
    }
    view.once('destroy', () => {
      if (!views.delete(view)) return;
      retiredViews.push({ name, rendered: false, attached: false, destroyed: true });
      if (retiredViews.length > 40) retiredViews.shift();
    });

    return view;
  },
  check(id, observed) {
    checks.set(id, {
      id,
      expected: true,
      observed: Boolean(observed),
    });
    const receipt = receiptViews.get(id);

    if (receipt) {
      receipt.getState().observed = Boolean(observed);
      receipt.render();
    }
  },
  observeRegion(name, region) {
    observedRegions.set(name, region);
  },
  showRetired(view) {
    lesson.showChildView('retiredEvidence', view);
  },
  updateObjects(name, objects) {
    objectGroups.set(name, objects);
    lesson.showChildView(
      'board',
      new ObjectBoard({
        model: {
          objects: [...objectGroups.values()].flat(),
        },
      }),
    );
  },
  reset() {
    lesson.getRegion('retiredEvidence').empty();
    objectGroups.clear();
    lesson.getRegion('board').empty();
    checks.clear();
    views.clear();
    retiredViews.length = lifecycle.length = 0;
    lifecycleDropped = 0;
    observedRegions.clear();
    this.observeRegion('root', lesson.getRegion('experiment'));
    for (const receipt of receiptViews.values()) {
      receipt.getState().observed = null;
      receipt.render();
    }
  },
  inspect() {
    return {
      sourceSelection,
      checks: [...checks.values()],
      lifecycle,
      lifecycleDropped,
      views: [...views].map(([view, name]) => ({ name, view })),
      retiredViews,
      regions: [...observedRegions].map(([name, region]) => ({
        name,
        region,
      })),
    };
  },
};

function story(text) {
  lesson.showChildView(
    'story',
    new Story({
      model: {
        text,
      },
    }),
  );
}
function explain(title, references, observation, steps = []) {
  const excerpts = [references].flat().map(({ file, symbol }) => sections[file]?.[symbol] || null);
  lesson.showChildView(
    'explanation',
    new Explanation({
      model: {
        title,
        excerpts,
        observation,
        steps,
      },
    }),
  );
}
function stage({ icon, title, question, introduction, instruction, evidence }) {
  lesson = new Lesson({
    model: {
      icon,
      title,
      introduction,
      question,
      evidence,
    },
  });
  const rootRegion = new Region({
    el: '#app',
  });
  rootRegion.show(lesson);
  if (instruction) story(instruction);
  return rootRegion;
}
function inspectRecipe() {
  return demoInspector.inspect();
}
// The controller owns subscriptions and teaching UI. App Views never import it.
const LessonController = MnObject.extend({
  initialize({ configuration, ViewClass, viewOptions = {} }) {
    this.rootRegion = stage(configuration);
    this.region = lesson.getRegion('experiment');
    this.ViewClass = ViewClass;
    this.viewOptions = viewOptions;
    this.showExperiment();
  },
  showExperiment() {
    const options = typeof this.viewOptions === 'function' ? this.viewOptions() : this.viewOptions;
    this.view = new this.ViewClass(options);
    demoInspector.observeRegion('root', this.region);
    demoInspector.observeView('shell', this.view);
    this.observe(this.view);
    this.region.show(this.view);
    this.ready?.(this.view);
  },
  reset() {
    this.region.empty();
    this.stopListening();
    demoInspector.reset();
    this.showExperiment();
  },
  onBeforeDestroy() {
    this.rootRegion.destroy();
  },
});
export { LessonController, demoInspector, story, explain, inspectRecipe };
