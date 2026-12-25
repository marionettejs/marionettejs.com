import { View } from 'marionette';
import { html } from '@mnjs/html';
import { MissionControl, StationLoader, StationControls, MissionChapters } from './readiness.js';

// The shell around both chapters. readiness.js decides when the flight screen may
// appear. flight.js decides what happens to a delivery that is called off.
const messages = {
  closed: 'CLOSED. There is no flight screen. Open the hangar to start.',
  opening: 'PREPARING. There is no flight screen yet.',
  open: 'OPEN. The flight screen exists now. Chapter 2 is unlocked.',
  failed: 'FAILED. The antenna fell into the cheese. Open again to retry.',
  destroyed: 'DESTROYED. Even the cat has gone home. Reset builds a new Application.',
};
const StationConsole = View.extend({
  className: 'mission-console',
  template: () => html`
    <div class="chapters-slot"></div>
    <div class="station-screen"></div>
    <div class="loader-slot"></div>
    <div class="controls-slot station-controls"></div>`,
  ui: {
    screen: '.station-screen',
  },
  regions: {
    chapters: '.chapters-slot',
    loader: '.loader-slot',
    controls: '.controls-slot',
  },
  childViewEvents: {
    'select:readiness': 'onSelectReadiness',
    'select:flight': 'onSelectFlight',
    'click:open': 'onClickOpen',
    'click:close': 'onClickClose',
    'click:failPreparation': 'onClickFailPreparation',
    'click:destroy': 'onClickDestroy',
    'click:reset': 'onClickReset',
    'toggle:exploration': 'onToggleExploration',
  },
  onSelectReadiness() {
    this.showChapter(1);
  },
  onSelectFlight() {
    this.showChapter(2);
  },
  showChapter(chapter) {
    this.chapter = chapter;
    this.el.dataset.chapter = chapter;
    this.triggerMethod('change:chapter', chapter);
    // Keep the chapter buttons and keyboard focus while the selection changes.
    const model = { chapter, ready: this.phase === 'open' };
    const chapters = this.getChildView('chapters');
    if (chapters) {
      Object.assign(chapters.model, model);
      chapters.render();
    } else {
      this.showChildView('chapters', new MissionChapters({ model }));
    }
  },
  onToggleExploration(exploring) {
    this.exploring = exploring;
  },
  initialize() {
    this.attempt = 0;
  },
  onBeforeRender() {
    this.releaseApplication();
  },
  onRender() {
    this.application = new MissionControl({
      region: {
        el: this.getUI('screen')[0],
      },
    });
    this.present('closed');
  },
  onClickOpen() {
    if (this.phase === 'opening') {
      this.preparationStep = this.getChildView('loader').advance();
      this.updateControls();
      return;
    }
    return this.openStation();
  },
  // start() resolves true when ready, resolves false when cancelled, and rejects on failure.
  async openStation() {
    const attempt = ++this.attempt;
    const { application } = this;
    this.present('opening');
    const loader = this.getChildView('loader');
    try {
      const started = await application.start({ loader });
      if (application !== this.application || this.isDestroyed()) return;
      this.triggerMethod('settle:start', started);
      if (started && attempt === this.attempt) this.present('open');
    } catch (error) {
      if (attempt !== this.attempt) return;
      this.triggerMethod('fail:start', error);
      this.present('failed');
    }
  },
  onClickClose() {
    ++this.attempt;
    this.application.stop();
    this.present('closed');
  },
  onClickFailPreparation() {
    this.getChildView('loader').fail();
  },
  onClickDestroy() {
    ++this.attempt;
    this.application.destroy();
    this.present('destroyed');
  },
  onClickReset() {
    this.triggerMethod('reset:station');
  },
  updateControls() {
    const model = {
      phase: this.phase,
      exploring: this.exploring,
      preparationStep: this.preparationStep,
    };
    const controls = this.getChildView('controls');
    if (controls) {
      // Patch the same template so focus stays on the hangar button between steps.
      Object.assign(controls.model, model);
      controls.render();
    } else {
      this.showChildView('controls', new StationControls({ model }));
    }
  },
  present(phase) {
    this.phase = phase;
    this.preparationStep = phase === 'opening' ? 1 : phase === 'open' ? 4 : 0;
    this.showChildView('loader', new StationLoader({ model: { phase, message: messages[phase] } }));
    // The last step disables Open. Follow the keyboard only if it is still there.
    const advanceFocus = phase === 'open' && this.getChildView('controls').getUI('open')[0].matches(':focus');
    this.updateControls();
    this.showChapter(1);
    if (advanceFocus) this.getChildView('chapters').getUI('flight')[0].focus();
    this.triggerMethod('change:phase', phase);
  },
  releaseApplication() {
    this.attempt++;
    this.application?.destroy();
  },
  onBeforeDestroy() {
    this.releaseApplication();
  },
});

export { StationConsole };
