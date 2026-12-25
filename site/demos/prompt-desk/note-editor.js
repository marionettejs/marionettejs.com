import { View } from 'marionette';
import { Model } from '@mnjs/data';
import { html } from '@mnjs/html';
import { live } from '@mnjs/html/directives/live.js';
import { crew, urgencies } from './show-data.js';

const fields = ['title', 'place', 'assignee', 'urgency'];

// Edits stay on the note until they are saved or discarded. Leaving for another
// note and coming back opens the editor where it was.
export const NoteEditor = View.extend({
  tagName: 'form',
  className: 'note-editor',
  ui: { title: '[name=title]' },
  attributes: { 'aria-label': 'Edit note' },
  createState() {
    return new Model({ changedBy: '' });
  },
  initialize() {
    this.model.edits ??= Object.fromEntries(fields.map(field => [field, this.model.get(field) || '']));
  },
  modelEvents: {
    entry: 'onEntry',
    'change:saving': 'render',
    'change:saveError': 'render',
  },
  stateEvents: { 'change:changedBy': 'render' },
  templateContext() {
    return { ...this.model.edits, changedBy: this.getState().get('changedBy') };
  },
  template: ({ id, title, place, assignee, urgency, saving, saveError, changedBy }) => html`
    <p class="note-id">Editing ${id}</p>
    <label class="wide">Title <input name="title" required maxlength="90" .value=${live(title)} ?readonly=${saving}></label>
    <label>Where <input name="place" required maxlength="50" .value=${live(place)} ?readonly=${saving}></label>
    <label>With <select name="assignee" ?disabled=${saving}>
      <option value="">Nobody yet</option>
      ${crew.map(name => html`<option value=${name} ?selected=${name === assignee}>${name}</option>`)}
    </select></label>
    <label>Urgency <select name="urgency" ?disabled=${saving}>
      ${Object.entries(urgencies).map(([value, label]) => html`<option value=${value} ?selected=${value === urgency}>${label}</option>`)}
    </select></label>
    ${changedBy ? html`<p class="changed-by" role="status">${changedBy} just updated this note. Your edits are untouched.</p>` : ''}
    <div class="note-actions">
      <button type="submit" class="primary" aria-disabled=${Boolean(saving)}>${saving ? 'Saving…' : saveError ? 'Save again' : 'Save'}</button>
      <button type="button" class="cancel">Discard edits</button>
    </div>
    ${saveError ? html`<p class="save-error" role="alert">${saveError} Your edits are still here.</p>` : ''}`,
  events: {
    'input input, select': 'onInput',
    'click .cancel': 'discard',
    submit: 'onSubmit',
    keydown: 'onKeydown',
  },
  onAttach() {
    this.focusHeading();
  },
  onEntry({ author }) {
    this.getState().set('changedBy', author);
  },
  onInput({ delegateTarget }) {
    this.model.edits[delegateTarget.name] = delegateTarget.value;
  },
  onKeydown(event) {
    if (event.key === 'Escape') this.discard();
  },
  async onSubmit(event) {
    event.preventDefault();
    const { assignee, ...changes } = this.model.edits;
    if (!await this.model.save({ ...changes, assignee: assignee || null })) return;
    this.model.edits = null;
    if (!this.isDestroyed()) this.trigger('close:editor');
  },
  discard() {
    this.model.edits = null;
    this.model.set('saveError', '');
    this.trigger('close:editor');
  },
  focusHeading() {
    this.getUI('title')[0].focus();
  },
});
