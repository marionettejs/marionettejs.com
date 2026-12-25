import { View } from 'marionette';
import { Model } from '@mnjs/data';
import { html } from '@mnjs/html';
import { RadioWidget } from './motion.js';

// Start with Radio: its Regions own the controls and readout.
// RadioWidget in motion.js owns animation and the external subscription.
const RadioReadout = View.extend({
  template: ({ frames, deliveries }) =>
    html`<small class="radio-frames">${frames} animation frames</small><p class="widget">Broadcasts heard: <strong>${deliveries}</strong></p>`,
});
const RadioTuner = View.extend({
  stateEvents: {
    'change:frequency': 'render',
    'change:playing': 'render',
  },
  templateContext() {
    return this.getState().toObject();
  },
  template: ({
    playing,
    frequency,
  }) => html`<label class="tuning">Frequency <b>${frequency}</b>
      <input type="range" min="1" max="9" .value=${frequency} aria-label="Radio frequency"></label>
    <button class="pause-radio">
      <span aria-hidden="true">${playing ? 'Ⅱ' : '▶'}</span>${playing ? 'Pause' : 'Resume'} wave</button>`,
  ui: {
    frequency: '[type=range]',
    pause: '.pause-radio',
  },
  events: {
    'input @ui.frequency': 'onInputFrequency',
  },
  triggers: {
    'click @ui.pause': 'click:playback',
  },
  onInputFrequency({ delegateTarget }) {
    const frequency = Number(delegateTarget.value);
    this.getState().set('frequency', frequency);
  },
  onClickPlayback() {
    const state = this.getState();
    state.set('playing', !state.get('playing'));
  },
});
// The same template call site retains the button and slider across playback
// renders, including keyboard focus. main.js configures HtmlDomApi for all Views.
const Radio = View.extend({
  className: 'receiver',
  template: () => html`
    <div class="radio-display">
      <div class="radio-dial">FM 404 <span>Listening</span></div>
      <div class="equalizer" aria-hidden="true">${Array.from({ length: 9 }, () => html`<i></i>`)}</div>
      <div class="readout"></div>
    </div>
    <div class="tuner"></div>`,
  ui: {
    bars: '.equalizer i',
  },
  regions: {
    readout: '.readout',
    tuner: '.tuner',
  },
  createState() {
    return new Model({
      playing: true,
      frequency: 4,
    });
  },
  stateEvents: {
    'change:frequency': 'syncWidgetSettings',
    'change:playing': 'syncWidgetSettings',
  },
  onRender() {
    this.showChildView(
      'readout',
      new RadioReadout({
        model: {
          frames: 0,
          deliveries: 0,
        },
      }),
    );
    this.showChildView('tuner', new RadioTuner({ state: this.getState() }));
  },
  onDomRefresh() {
    // The Radio owns the settings; the tuner borrows them, even after a render.
    // Each attachment or attached render mounts a widget on the current DOM.
    const settings = this.getState().toObject();
    this.widget = new RadioWidget({
      bars: this.getUI('bars'),
      ...settings,
    });
    this.listenTo(this.widget, 'render:frame', this.onRenderFrame);
    this.listenTo(this.widget, 'receive:broadcast', this.onReceiveBroadcast);
    this.widget.start();
    this.renderReadout();
  },
  onRenderFrame() {
    this.renderReadout();
  },
  onReceiveBroadcast() {
    this.renderReadout();
  },
  renderReadout() {
    const readout = this.getChildView('readout');
    readout.model = this.widget.getState();
    readout.render();
  },
  syncWidgetSettings() {
    const { widget } = this;
    if (!widget || widget.isDestroyed()) return;
    const { frequency, playing } = this.getState().toObject();
    widget.tune(frequency);
    widget.setPlaying(playing);
  },
  snapshot() {
    return {
      ...this.widget.getState(),
      levels: [...this.widget.getState().levels],
    };
  },
  onDomRemove() {
    // Marionette calls this before an attached render or detach (including destroy).
    this.widget?.destroy();
  },
});
const RetiredRadio = View.extend({
  className: 'retired-radio',
  template: ({
    levels,
    frames,
    deliveries,
  }) => html`<p>Retired radio <span>Final frame</span></p>
    <div class="radio-display">
    <div class="equalizer" aria-hidden="true">${levels.map(level => html`<i style="transform:scaleY(${level})"></i>`)}</div>
    <small class="radio-frames">${frames} animation frames</small><p class="widget">Broadcasts heard: <strong>${deliveries}</strong></p></div>`,
});

export { Radio, RetiredRadio };
