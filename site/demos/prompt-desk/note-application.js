import { Application } from 'marionette';
import { Collection } from '@mnjs/data';
import { Entries, EntriesError, EntriesLoading, NoteView } from './note-views.js';
import { showService } from './show-service.js';

// Owns one open note. Stopping it cancels an unfinished load, so a slow answer
// about the last note can never land on this one.
export const NoteApplication = Application.extend({
  viewEvents: { 'retry:entries': 'retry' },
  open(note, region) {
    this.stop();
    this.note = note;
    return this.load({ region });
  },
  load(options) {
    return this.start(options).catch(error => {
      this.getView().showChildView('entries', new EntriesError({ model: this.note, message: error.message }));
    });
  },
  retry() {
    this.load();
  },
  onBeforeStart() {
    const view = this.getView() || this.showView(new NoteView({ model: this.note }));
    view.showChildView('entries', new EntriesLoading());
  },
  prepareStart(options, { signal }) {
    return showService.loadEntries(this.note.id, { signal });
  },
  onStart(app, options, entries) {
    this.getView().showChildView('entries', new Entries({
      model: this.note,
      collection: new Collection(entries),
    }));
  },
});
