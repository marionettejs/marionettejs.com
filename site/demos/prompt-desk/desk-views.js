import { View } from 'marionette';
import { html } from '@mnjs/html';
import { departments } from './show-data.js';
import { showService } from './show-service.js';
import { QueueView } from './queue-views.js';

export const DeskLoading = View.extend({
  className: 'desk-loading',
  template: () => html`<p role="status">Untangling the desk…</p>`,
});

export const DeskError = View.extend({
  className: 'desk-loading',
  template: () => html`
    <p role="alert">The desk could not reach the show.</p>
    <button type="button" class="primary">Try again</button>`,
  triggers: { 'click button': 'retry:show' },
});

const pad = number => String(number).padStart(2, '0');

export const Clock = View.extend({
  className: 'clock',
  attributes: { role: 'timer', 'aria-label': 'Time to curtain' },
  templateContext() {
    const seconds = showService.secondsToCurtain();
    return { minutes: Math.floor(seconds / 60), seconds: pad(seconds % 60) };
  },
  template: ({ minutes, seconds }) => html`
    <span class="clock-time">${minutes}:${seconds}</span><span class="clock-label">to curtain</span>`,
  onAttach() {
    this.timer = setInterval(() => this.render(), 1000);
  },
  onBeforeDetach() {
    clearInterval(this.timer);
  },
});

// One cue light per department: red while something needs doing now, amber while
// something must be done by curtain, green when the department is clear.
export const Readiness = View.extend({
  className: 'readiness',
  collectionEvents: {
    update: 'render',
    'change:status': 'render',
    'change:urgency': 'render',
  },
  templateContext() {
    const blocking = this.collection.toArray().filter(note => note.status === 'open' && note.urgency !== 'run');
    const lights = Object.entries(departments).map(([dept, name]) => {
      const waiting = blocking.filter(note => note.dept === dept);
      const urgent = waiting.some(note => note.urgency === 'now');
      return { dept, name, count: waiting.length, light: urgent ? 'red' : waiting.length ? 'amber' : 'green' };
    });
    return { lights, remaining: blocking.length };
  },
  template: ({ lights, remaining }) => html`
    <p class="readiness-summary">${remaining
      ? html`<strong>${remaining}</strong> to clear before curtain`
      : html`<strong>All clear.</strong> Places, please.`}</p>
    <ul class="cue-lights">${lights.map(({ dept, name, count, light }) => html`
      <li class="cue-light" data-light=${light} title="${name}">
        <span aria-hidden="true">${dept}</span>
        <span class="sr-only">${name}: ${count ? `${count} to clear` : 'clear'}</span>
      </li>`)}</ul>`,
});

export const Conditions = View.extend({
  className: 'conditions',
  createState() {
    return { paused: false };
  },
  templateContext() {
    return { connection: showService.getConnection(), paused: this.getState().paused };
  },
  template: ({ connection, paused }) => html`
    <div class="wifi" role="group" aria-label="Simulated backstage Wi-Fi">
      <span class="conditions-label">Backstage Wi-Fi</span>
      ${['good', 'slow', 'out'].map(value => html`
        <button type="button" class="wifi-option" value=${value} aria-pressed=${connection === value}>${value}</button>`)}
    </div>
    <button type="button" class="feed-toggle" aria-pressed=${paused}>${paused ? 'Resume' : 'Pause'} live updates</button>`,
  events: {
    'click .wifi-option': 'onClickWifi',
    'click .feed-toggle': 'onClickFeed',
  },
  onClickWifi({ delegateTarget }) {
    showService.setConnection(delegateTarget.value);
    this.render();
  },
  onClickFeed() {
    const state = this.getState();
    state.paused = !state.paused;
    showService.setPaused(state.paused);
    this.render();
  },
});

const Announcer = View.extend({
  className: 'sr-only',
  attributes: { role: 'status' },
  template: ({ announcement }) => html`${announcement}`,
  modelEvents: { 'change:announcement': 'render' },
});

export const DeskView = View.extend({
  className: 'desk',
  attributes: { 'data-pane': 'queue' },
  stateEvents: { 'change:pane': 'onChangePane' },
  template: ({ title, house, performance }) => html`<div class="desk-layout">
    <header class="desk-header">
      <div class="show-title">
        <h2>${title}</h2>
        <p>${house} · Performance ${performance}</p>
      </div>
      <div class="readiness-region"></div>
      <div class="clock-region"></div>
    </header>
    <section class="queue-region" aria-label="Notes"></section>
    <section class="note-region" aria-label="Open note"></section>
    <footer class="desk-footer"><div class="conditions-region"></div><div class="announcer-region"></div></footer></div>`,
  regions: {
    readiness: '.readiness-region',
    clock: '.clock-region',
    queue: '.queue-region',
    note: '.note-region',
    conditions: '.conditions-region',
    announcer: '.announcer-region',
  },
  childViewTriggers: {
    'select:note': 'select:note',
    'close:note': 'close:note',
  },
  events: { keydown: 'onKeydown' },
  onRender() {
    const { collection } = this;
    const state = this.getState();
    this.showChildView('readiness', new Readiness({ collection }));
    this.showChildView('clock', new Clock());
    this.showChildView('queue', new QueueView({ collection, state }));
    this.showChildView('conditions', new Conditions());
    this.showChildView('announcer', new Announcer({ model: state }));
  },
  onChangePane(state, pane) {
    this.el.dataset.pane = pane;
    if (pane === 'queue') this.getChildView('queue').focusSelected();
    else if (!this.getChildView('queue').el.offsetParent) this.getChildView('note').focusHeading();
  },
  onKeydown(event) {
    if (event.key !== '/' || event.target.closest('input, textarea, select')) return;
    event.preventDefault();
    this.getChildView('queue').focusSearch();
  },
});
