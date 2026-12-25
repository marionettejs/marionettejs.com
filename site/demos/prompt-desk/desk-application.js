import { Application } from 'marionette';
import { Collection, Model } from '@mnjs/data';
import { DeskError, DeskLoading, DeskView } from './desk-views.js';
import { Note } from './note.js';
import { NoteApplication } from './note-application.js';
import { showService } from './show-service.js';

// Owns the evening: the notes, what is selected, and the live feed.
export const DeskApplication = Application.extend({
  childApps: { note: NoteApplication },
  viewEvents: {
    'select:note': 'selectNote',
    'close:note': 'showQueue',
    'retry:show': 'retry',
  },
  stateEvents: { 'change:selectedId': 'openSelectedNote' },
  createState() {
    return new Model({ selectedId: null, tab: 'open', query: '', pane: 'queue', announcement: '' });
  },
  open(options) {
    return this.start(options).catch(() => this.showView(new DeskError()));
  },
  retry() {
    this.open();
  },
  onBeforeStart() {
    this.showView(new DeskLoading());
  },
  prepareStart(options, { signal }) {
    return showService.loadShow({ signal });
  },
  onStart(app, options, { show, notes }) {
    const state = this.getState();
    this.notes = new Collection(notes, { model: Note });
    this.showView(new DeskView({ model: show, collection: this.notes, state }));
    this.stopListeningToShow = showService.subscribe(update => this.receive(update));
    state.set({ selectedId: this.notes.at(0).id, pane: 'queue' });
  },
  selectNote(id) {
    this.getState().set({ selectedId: id, pane: 'note' });
  },
  showQueue() {
    this.getState().set('pane', 'queue');
  },
  openSelectedNote(state, id) {
    const note = this.notes.get(id);
    if (!note) return;
    note.set('unread', false);
    this.getChildApp('note').open(note, this.getView().getRegion('note'));
  },
  receive({ note: record, entry }) {
    const isSelected = record.id === this.getState().get('selectedId');
    let note = this.notes.get(record.id);
    if (!note) {
      note = this.notes.add({ ...record, unread: true });
    } else {
      note.set({ ...record, unread: !isSelected });
      note.trigger('entry', entry);
    }
    this.getState().set('announcement', `${entry ? 'Update on' : 'New note'}: ${note.get('title')}`);
  },
  onStop() {
    this.stopListeningToShow?.();
    this.getState().set('selectedId', null);
  },
});
