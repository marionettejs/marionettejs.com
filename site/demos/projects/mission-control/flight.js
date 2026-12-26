import { View } from 'marionette';
import { html } from '@mnjs/html';
import { animateFlight } from './motion.js';
import { ship, wedge, bang, scenery } from './art.js';

const flightDuration = 3000;
const beamWindow = {
  start: 0.4,
  end: 0.6,
};
function flightContext({ progress, status, commits }) {
  const outcomes = {
    ready: [ship, 'Ready on the roof. Three seconds to the moon.'],
    flying: [ship, 'In flight. The moon has ordered extra cheese.'],
    landed: [wedge, 'Delivered! One wedge. Zero interplanetary invoices paid.'],
    failed: [bang, 'Engine failed. No cheese delivered. Try a fresh ship.'],
    retired: [ship, `Retired: ${commits} deliveries. This flight cannot do more work.`],
  };
  const [picture, message] = outcomes[status];
  return {
    picture,
    message,
    left: 10 + 80 * progress,
  };
}
const flightTemplate = ({ left, picture, message }) => html`
  <span class="rocket" role="img" aria-label="Cheese delivery rocket" style="left:${left}%">${picture}</span>
  <p class="result" role="status">${message}</p>`;

// Chapter 2. A Mission is a View with one unfinished job. It makes its own
// AbortController, so destroying the View also calls off the delivery.
const Mission = View.extend({
  ui: {
    rocket: '.rocket',
  },
  initialize() {
    this.controller = new AbortController();
  },
  createState() {
    return {
      status: 'flying',
      progress: 0,
      commits: 0,
    };
  },
  templateContext() {
    return flightContext(this.getState());
  },
  template: flightTemplate,
  // FlightDeck starts this after showing the View. Lifecycle hooks do not await it.
  async fly({ guided = false } = {}) {
    const state = this.getState();
    const { signal } = this.controller;
    this.animation = animateFlight(this.getUI('rocket')[0], {
      duration: flightDuration,
      signal,
      guided,
      onPause: () => this.triggerMethod('pause:flight'),
    });
    try {
      await this.animation.finished;
      if (signal.aborted) return;
      Object.assign(state, {
        status: 'landed',
        progress: 1,
        commits: state.commits + 1,
      });
    } catch (error) {
      if (signal.aborted) return;
      if (state.status !== 'failed') throw error;
    }
    this.animation.cancel();
    this.render();
    this.triggerMethod('settle:flight', this);
  },
  getProgress() {
    return ['running', 'paused'].includes(this.animation?.playState)
      ? this.animation.currentTime / flightDuration
      : this.getState().progress;
  },
  snapshot() {
    return {
      status: 'retired',
      progress: this.getProgress(),
      commits: this.getState().commits,
    };
  },
  fail() {
    const state = this.getState();
    if (state.status !== 'flying') {
      return;
    }
    Object.assign(state, { status: 'failed', progress: this.getProgress() });
    this.animation.cancel();
  },
  onBeforeDestroy() {
    this.controller.abort();
  },
});
const RetiredFlight = View.extend({
  className: 'retired-flight',
  templateContext() {
    return flightContext(this.model);
  },
  template: model => html`
    <small>RETIRED FLIGHT, frozen at the moment its View left</small>
    <div class="flight-arena">${scenery}${flightTemplate(model)}</div>`,
});
// The beam is a sibling View, so its flash survives a hit destroying the ship.
const Beam = View.extend({
  className: 'beam',
  template: () => html``,
  flash() {
    this.animation = this.el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 500,
      fill: 'forwards',
    });
  },
  onBeforeDestroy() {
    this.animation?.cancel();
  },
});
const BeamFeedback = View.extend({
  className: 'beam-feedback',
  attributes: {
    role: 'status',
  },
  template: ({ message }) => html`${message}`,
});
const FlightControls = View.extend({
  className: 'controls',
  createState() {
    return {
      exploring: false,
    };
  },
  templateContext() {
    return this.getState();
  },
  events: {
    'click @ui.exploration': 'onClickExploration',
  },
  onClickExploration() {
    this.getState().exploring = !this.getState().exploring;
  },
  template: ({ flying, exploring, paused }) => html`
    <button id="guided-flight" class="primary">Guided flight · pause halfway</button>
    <button id="cancel-flight" class="primary" ?disabled=${!paused}>Cancel this flight</button>
    <p class="fine flight-game-label">Or work the beam yourself. The ship crosses in three seconds.</p>
    <button id="launch-worker">Launch / restart</button>
    <button id="fire-beam" ?disabled=${!flying}>Fire beam</button>
    <details class="flight-more" ?open=${exploring}><summary>Try an engine failure</summary><button id="fail-worker" ?disabled=${!flying}>Break the engine</button></details>`,
  ui: {
    guided: '#guided-flight',
    cancel: '#cancel-flight',
    launch: '#launch-worker',
    beam: '#fire-beam',
    fail: '#fail-worker',
    exploration: '.flight-more > summary',
  },
  triggers: {
    'click @ui.guided': 'click:guidedFlight',
    'click @ui.cancel': 'click:cancelFlight',
    'click @ui.launch': 'click:launch',
    'click @ui.beam': 'click:fireBeam',
    'click @ui.fail': 'click:breakEngine',
  },
});
// The deck owns the night sky, the beam and the controls. Only the ship and its
// caption live in the worker Region, so only they leave when a flight does.
const FlightDeck = View.extend({
  className: 'flight-deck',
  template: () => html`
    <div class="flight-arena">
      ${scenery}
      <div class="beam-zone" aria-hidden="true"></div>
      <small class="beam-label">BEAM ZONE · 40–60%</small>
      <div class="beam-slot"></div>
      <div class="slot flight-slot">${flightTemplate(
        flightContext({ status: 'ready', progress: 0, commits: 0 }),
      )}</div>
    </div>
    <div class="feedback-slot"></div>
    <div class="controls-slot"></div>`,
  regions: {
    worker: '.slot',
    beam: '.beam-slot',
    feedback: '.feedback-slot',
    controls: '.controls-slot',
  },
  childViewEvents: {
    'click:guidedFlight': 'onClickGuidedFlight',
    'click:cancelFlight': 'onClickCancelFlight',
    'click:launch': 'onClickLaunch',
    'click:fireBeam': 'onClickFireBeam',
    'click:breakEngine': 'onClickBreakEngine',
  },
  childViewTriggers: {
    'pause:flight': 'pause:flight',
    'settle:flight': 'settle:flight',
  },
  onRender() {
    this.showChildView(
      'controls',
      new FlightControls({
        model: { flying: false, paused: false },
      }),
    );
    this.feedback('Patrol here. Take the guided flight first. It stops halfway and waits for you.');
  },
  onClickGuidedFlight() {
    this.launch({ guided: true });
  },
  onClickLaunch() {
    this.launch({ guided: false });
  },
  launch({ guided }) {
    this.getRegion('beam').empty();
    this.feedback(
      guided
        ? 'Ship sighted. It will pause at 50% with its Promise still pending.'
        : 'Ship sighted. Fire while it is in the lane, 40–60% of the way.',
    );
    const mission = new Mission();
    this.showChildView('worker', mission);
    this.triggerMethod('launch:flight', mission);
    mission.fly({ guided }).catch(error => this.triggerMethod('fail:flight', error));
    this.updateControls({ flying: true });
  },
  onPauseFlight() {
    this.updateControls({ flying: true, paused: true });
    this.feedback(
      'Paused at 50%. The View is alive, the Promise is pending and nothing has been delivered. Cancel this flight when you are ready.',
    );
  },
  onClickCancelFlight() {
    this.cancelFlight();
    this.feedback(
      'View destroyed. Flight aborted. Zero cheese delivered. The station is still open.',
    );
  },
  onClickFireBeam() {
    const progress = this.getChildView('worker').getProgress();
    const beam = new Beam();
    this.showChildView('beam', beam);
    beam.flash();
    if (progress >= beamWindow.start && progress <= beamWindow.end) {
      this.triggerMethod('hit:flight', progress);
    } else {
      this.triggerMethod('miss:flight', progress);
    }
  },
  onMissFlight(progress) {
    this.feedback(
      `Miss at ${Math.round(progress * 100)}%. The ship keeps flying. Fire between 40% and 60%.`,
    );
  },
  onHitFlight(progress) {
    this.cancelFlight();
    this.feedback(
      `Hit at ${Math.round(progress * 100)}%! View destroyed. Flight aborted. Zero cheese delivered.`,
    );
  },
  cancelFlight() {
    this.getRegion('worker').empty();
    this.updateControls({ flying: false });
    this.triggerMethod('cancel:flight');
  },
  onClickBreakEngine() {
    this.getChildView('worker').fail();
  },
  onSettleFlight(mission) {
    this.updateControls({ flying: false });
    this.feedback(
      mission.getState().status === 'failed'
        ? 'Engine failed. No delivery was committed. Launch again for a fresh ship.'
        : 'It got through. This flight delivered once. Launch again for a fresh ship.',
    );
  },
  updateControls({ flying, paused = false }) {
    const controls = this.getChildView('controls');
    Object.assign(controls.model, { flying, paused });
    controls.render();
  },
  feedback(message) {
    this.showChildView('feedback', new BeamFeedback({ model: { message } }));
  },
});

export { Mission, FlightDeck, RetiredFlight };
