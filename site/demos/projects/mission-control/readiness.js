import { View, Application } from 'marionette';
import { html } from '@mnjs/html';
import { FlightDeck } from './flight.js';
import { animateHangar } from './motion.js';
import { ship, shipOutline, launchBay, leftDoor, rightDoor, fallenAntenna } from './art.js';

// Chapter 1. start() waits for prepareStart. Marionette supplies the signal and
// aborts it if the Application stops first, so onStart cannot run too early.
const MissionControl = Application.extend({
  async prepareStart({ loader }, { signal }) {
    await loader.prepare(signal);
  },
  onStart() {
    this.showView(new FlightDeck());
  },
});

const steps = 4;
const stepDuration = 250;
const PreparationStatus = View.extend({
  tagName: 'p',
  className: 'station-status',
  attributes: {
    role: 'status',
  },
  template: ({ message }) => html`${message}`,
});
const StationLoader = View.extend({
  regions: {
    status: '.station-status-slot',
  },
  ui: {
    doors: '.hangar-door',
  },
  template: ({ phase }) => html`
    <section class="station-loader" data-phase="${phase}">
      <div class="hangar" aria-hidden="true">
        ${launchBay}
        <div class="floor-marks">${[4, 3, 2, 1, 1, 2, 3, 4].map(step => html`<i>${step}</i>`)}</div>
        <span class="hangar-ship">${phase === 'open' ? ship : shipOutline}</span>
        <div class="hangar-door">${leftDoor}</div><div class="hangar-door">${rightDoor}</div>
        ${phase === 'failed' ? fallenAntenna : null}
        <span class="hangar-sign">${phase === 'destroyed' ? 'To let. Smells of cheese.' : 'Brie’s Overnight Cheese'}</span>
      </div>
      <div class="station-status-slot"></div>
    </section>`,
  onRender() {
    this.showStatus(this.model.message);
  },
  showStatus(message) {
    this.showChildView('status', new PreparationStatus({ model: { message } }));
  },
  async prepare(signal) {
    this.animations = animateHangar(this.getUI('doors'), {
      duration: steps * stepDuration,
      signal,
    });
    this.step = 0;
    this.advance();
    try {
      await Promise.all(this.animations.map(animation => animation.finished));
    } catch (error) {
      throw signal.aborted
        ? error
        : new Error('The antenna fell into the cheese', { cause: error });
    }
  },
  advance() {
    this.step = Math.min(this.step + 1, steps);
    for (const animation of this.animations) {
      if (this.step === steps) {
        animation.finish();
      } else {
        animation.currentTime = this.step * stepDuration;
      }
    }
    this.showStatus(
      `OPENING. ${this.step * 25}% · step ${this.step}/${steps}. Still no flight screen.`,
    );
    return this.step;
  },
  fail() {
    this.cancelDoors();
  },
  cancelDoors() {
    this.animations?.forEach(animation => animation.cancel());
  },
  onBeforeDestroy() {
    this.cancelDoors();
  },
});
const StationControls = View.extend({
  className: 'controls',
  ui: {
    open: '#open-station',
    close: '#close-station',
    fail: '#fail-preparation',
    destroy: '#destroy-station',
    reset: '#reset-station',
    exploration: '.station-more > summary',
  },
  triggers: {
    'click @ui.open': 'click:open',
    'click @ui.close': 'click:close',
    'click @ui.fail': 'click:failPreparation',
    'click @ui.destroy': 'click:destroy',
    'click @ui.reset': 'click:reset',
  },
  events: {
    'click @ui.exploration': 'onClickExploration',
  },
  onClickExploration() {
    this.model.exploring = !this.model.exploring;
    this.triggerMethod('toggle:exploration', this.model.exploring);
  },
  template: ({ phase, exploring, preparationStep }) => html`
    <button id="open-station" class="primary" ?disabled=${['open', 'destroyed'].includes(phase)}>${phase === 'open' ? 'Hangar open' : `Open hangar · ${preparationStep}/${steps}`}</button>
    <details class="station-more" ?open=${exploring}><summary>Cancel it, break it, or close up</summary>
    <p class="fine">Cancelling stops the wait. Breaking the antenna fails it. Closing an open station takes its flight screen, and any ship in the air, with it.</p>
    <button id="close-station" ?disabled=${!['opening', 'open'].includes(phase)}>${phase === 'opening' ? 'Cancel opening' : 'Close station'}</button>
    <button id="fail-preparation" ?disabled=${phase !== 'opening'}>Break the antenna</button>
    <button id="destroy-station" ?disabled=${phase === 'destroyed'}>Destroy station</button></details>
    <button id="reset-station" class="primary" ?hidden=${phase !== 'destroyed'}>Reset Cheese Patrol</button>`,
});
const MissionChapters = View.extend({
  className: 'mission-chapters',
  template: ({ chapter, ready }) => html`
    <button class="readiness-chapter" aria-pressed="${chapter === 1}">
      <b>1</b><span><small>Readiness</small> When may the app appear?</span></button>
    <button class="flight-chapter" aria-pressed="${chapter === 2}" ?disabled=${!ready}>
      <b>2</b><span><small>${ready ? 'Cancellation' : 'Cancellation · locked'}</small> What happens to unfinished work?</span></button>`,
  ui: {
    readiness: '.readiness-chapter',
    flight: '.flight-chapter',
  },
  triggers: {
    'click @ui.readiness': 'select:readiness',
    'click @ui.flight': 'select:flight',
  },
});

export { MissionControl, StationLoader, StationControls, MissionChapters };
