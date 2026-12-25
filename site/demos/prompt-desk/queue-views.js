import { CollectionView, View } from 'marionette';
import { html } from '@mnjs/html';
import { me, urgencies } from './show-data.js';

const urgencyOrder = Object.keys(urgencies);

const tabs = {
  open: { label: 'Open', includes: note => note.get('status') === 'open' },
  mine: { label: 'Mine', includes: note => note.get('status') === 'open' && note.get('assignee') === me },
  done: { label: 'Done', includes: note => note.get('status') === 'done' },
};

const NoteRow = View.extend({
  tagName: 'li',
  className: 'note-row',
  modelEvents: { change: 'render' },
  stateEvents: { 'change:selectedId': 'onChangeSelected' },
  templateContext() {
    return {
      selected: this.isSelected(),
      flag: this.model.get('saveError') ? 'Not saved'
        : this.model.get('replyFailed') ? 'Not sent'
        : this.model.get('saving') ? 'Saving'
        : this.model.get('hasDraft') ? 'Draft'
        : this.model.get('unread') ? 'New' : '',
    };
  },
  template: ({ id, dept, title, place, assignee, urgency, selected, flag }) => html`
    <button type="button" class="note-row-button" data-urgency=${urgency} aria-current=${selected}>
      <span class="note-row-title">${title}</span>
      ${flag ? html`<span class="flag" data-flag=${flag}>${flag}</span>` : ''}
      <span class="note-row-meta"><span class="dept" data-dept=${dept}>${id}</span> ${urgencies[urgency]} · ${assignee || 'Nobody yet'}</span>
    </button>`,
  ui: { open: '.note-row-button' },
  events: { 'click @ui.open': 'onClick', 'keydown @ui.open': 'onKeydown' },
  isSelected() {
    return this.getState().get('selectedId') === this.model.id;
  },
  onChangeSelected(state, selectedId) {
    if (this.wasSelected || selectedId === this.model.id) this.render();
  },
  onRender() {
    this.wasSelected = this.isSelected();
  },
  onClick() {
    this.trigger('select:note', this.model.id);
  },
  onKeydown(event) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    this.trigger('move:focus', this, step);
  },
  focus() {
    this.getUI('open')[0].focus();
  },
});

const NoMatches = View.extend({
  tagName: 'li',
  className: 'no-matches',
  template: () => html`<strong>Nothing here.</strong><span>Enjoy it. It won’t last.</span>`,
});

const NoteList = CollectionView.extend({
  tagName: 'ul',
  className: 'note-list',
  childView: NoteRow,
  emptyView: NoMatches,
  childViewOptions() {
    return { state: this.getState() };
  },
  childViewTriggers: { 'select:note': 'select:note' },
  viewComparator: ({ model }) => urgencyOrder.indexOf(model.get('urgency')),
  viewFilter({ model }) {
    const { tab, query } = this.getState().toObject();
    const text = `${model.id} ${model.get('title')} ${model.get('place')} ${model.get('assignee')}`;
    return tabs[tab].includes(model) && text.toLowerCase().includes(query.trim().toLowerCase());
  },
  stateEvents: { 'change:tab': 'filter', 'change:query': 'filter' },
  collectionEvents: { 'change:status': 'filter', 'change:assignee': 'filter', 'change:urgency': 'sort' },
  childViewEvents: { 'move:focus': 'onMoveFocus' },
  onMoveFocus(row, step) {
    const index = this.children.findIndexByView(row);
    this.children.findByIndex(index + step)?.focus();
  },
});

const QueueTabs = View.extend({
  className: 'queue-tabs',
  attributes: { role: 'group', 'aria-label': 'Show' },
  stateEvents: { 'change:tab': 'render' },
  collectionEvents: { update: 'render', 'change:status': 'render', 'change:assignee': 'render' },
  templateContext() {
    const notes = [...this.collection];
    return {
      options: Object.entries(tabs).map(([value, { label, includes }]) => ({
        value, label, count: notes.filter(includes).length, pressed: this.getState().get('tab') === value,
      })),
    };
  },
  template: ({ options }) => html`${options.map(({ value, label, count, pressed }) => html`
    <button type="button" value=${value} aria-pressed=${pressed}>${label} <span>${count}</span></button>`)}`,
  events: { 'click button': 'onClickTab' },
  onClickTab({ delegateTarget }) {
    this.getState().set('tab', delegateTarget.value);
  },
});

export const QueueView = View.extend({
  className: 'queue',
  template: () => html`
    <div class="queue-tools">
      <label class="sr-only" for="queue-search">Search notes</label>
      <input id="queue-search" type="search" placeholder="Search notes" autocomplete="off">
      <div class="tabs-region"></div>
    </div>
    <div class="list-region"></div>`,
  regions: { tabs: '.tabs-region', list: '.list-region' },
  ui: { search: '#queue-search' },
  events: {
    'input @ui.search': 'onInputSearch',
    'keydown @ui.search': 'onKeydownSearch',
  },
  childViewTriggers: { 'select:note': 'select:note' },
  onRender() {
    const { collection } = this;
    const state = this.getState();
    this.showChildView('tabs', new QueueTabs({ collection, state }));
    this.showChildView('list', new NoteList({ collection, state }));
  },
  onInputSearch({ delegateTarget }) {
    this.getState().set('query', delegateTarget.value);
  },
  onKeydownSearch(event) {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    this.getChildView('list').children.first()?.focus();
  },
  focusSearch() {
    this.getUI('search')[0].focus();
  },
  focusSelected() {
    const rows = this.getChildView('list').children;
    (rows.find(row => row.isSelected()) || rows.first())?.focus();
  },
});
