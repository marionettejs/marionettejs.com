import { CollectionView, View } from 'marionette';
import { html } from '@mnjs/html';
import { me, urgencies } from './show-data.js';
import { NoteEditor } from './note-editor.js';
import { Puppet } from './puppet-view.js';
import { ReplyBox } from './reply-box.js';

export const EntriesLoading = View.extend({
  className: 'entries-loading',
  template: () => html`<p role="status">Fetching the conversation…</p><i></i><i></i><i></i>`,
});

export const EntriesError = View.extend({
  className: 'entries-error',
  // A new entry means the network is back, so fetch what was missed.
  modelEvents: { entry: 'retry' },
  templateContext() {
    return { message: this.getOption('message') };
  },
  template: ({ message }) => html`
    <p role="alert"><strong>${message}</strong> Everything else still works.</p>
    <button type="button">Try again</button>`,
  events: { 'click button': 'retry' },
  retry() {
    this.trigger('retry:entries');
  },
});

const Entry = View.extend({
  tagName: 'li',
  className: 'entry',
  templateContext() {
    return { mine: this.model.get('author') === me };
  },
  template: ({ author, time, text, mine }) => html`
    <p class="entry-meta" data-mine=${mine}><strong>${author}</strong> <time>${time}</time></p><p>${text}</p>`,
});

export const Entries = CollectionView.extend({
  tagName: 'ol',
  className: 'entries',
  childView: Entry,
  modelEvents: { entry: 'onEntry' },
  onEntry(entry) {
    this.collection.add(entry);
    this.children.last().el.scrollIntoView({ block: 'nearest' });
  },
});

const NoteSummary = View.extend({
  className: 'note-summary',
  ui: { heading: 'h3' },
  modelEvents: { change: 'render' },
  templateContext() {
    return { mine: this.model.get('assignee') === me };
  },
  template: ({ id, dept, title, place, assignee, urgency, status, mine, saving, saveError }) => html`
    <p class="note-id"><span class="dept" data-dept=${dept}>${id}</span> <span class="urgency" data-urgency=${urgency}>${urgencies[urgency]}</span></p>
    <h3 tabindex="-1">${title}</h3>
    <dl class="facts">
      <div><dt>Where</dt><dd>${place}</dd></div>
      <div><dt>With</dt><dd>${assignee || 'Nobody yet'}</dd></div>
    </dl>
    <div class="note-actions" aria-busy=${Boolean(saving)}>
      <button type="button" class="primary resolve" aria-disabled=${Boolean(saving)}>${status === 'open' ? 'Mark done' : 'Reopen'}</button>
      ${mine ? '' : html`<button type="button" class="take" aria-disabled=${Boolean(saving)}>Take it</button>`}
      <button type="button" class="edit">Edit</button>
      <span class="save-status" role="status">${saving ? 'Saving…' : ''}</span>
    </div>
    ${saveError ? html`<p class="save-error" role="alert">${saveError} <button type="button" class="retry-save">Save again</button></p>` : ''}`,
  triggers: { 'click .edit': 'edit' },
  events: {
    'click .resolve': 'onClickResolve',
    'click .take': 'onClickTake',
    'click .retry-save': 'onClickRetrySave',
  },
  onClickResolve() {
    this.model.save({ status: this.model.get('status') === 'open' ? 'done' : 'open' });
  },
  onClickTake() {
    this.model.save({ assignee: me });
  },
  onClickRetrySave() {
    this.model.save(this.model.unsaved);
  },
  focusHeading() {
    this.getUI('heading')[0].focus();
  },
});

export const NoteView = View.extend({
  tagName: 'article',
  className: 'note',
  attributes() {
    return { 'data-dept': this.model.get('dept') };
  },
  template: () => html`
    <button type="button" class="back">← All notes</button>
    <div class="summary-region"></div>
    <div class="entries-region"></div>
    <div class="reply-region"></div>
    <div class="puppet-region"></div>`,
  regions: {
    summary: '.summary-region',
    entries: '.entries-region',
    reply: '.reply-region',
    puppet: '.puppet-region',
  },
  triggers: { 'click .back': 'close:note' },
  childViewEvents: { edit: 'showEditor', 'close:editor': 'closeEditor' },
  childViewTriggers: { 'retry:entries': 'retry:entries' },
  onRender() {
    if (this.model.edits) this.showEditor();
    else this.showSummary();
    this.showChildView('reply', new ReplyBox({ model: this.model.reply, note: this.model }));
    this.showChildView('puppet', new Puppet({ model: this.model }));
  },
  showSummary() {
    this.showChildView('summary', new NoteSummary({ model: this.model }));
  },
  showEditor() {
    this.showChildView('summary', new NoteEditor({ model: this.model }));
  },
  closeEditor() {
    this.showSummary();
    this.focusHeading();
  },
  focusHeading() {
    this.getChildView('summary').focusHeading();
  },
});
