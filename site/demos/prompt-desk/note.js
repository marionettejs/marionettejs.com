import { Model } from '@mnjs/data';
import { showService } from './show-service.js';

// A note outlives whichever View is showing it, so work that must survive a
// change of selection lives here: the unsent reply, unsaved edits and both
// kinds of pending request.
export const Note = Model.extend({
  initialize() {
    this.reply = new Model({ text: '', sending: false, error: '' });
    this.listenTo(this.reply, {
      'change:text': (reply, text) => this.set('hasDraft', Boolean(text.trim())),
      'change:error': (reply, error) => this.set('replyFailed', Boolean(error)),
    });
  },
  async save(changes) {
    if (this.get('saving')) return false;
    this.unsaved = changes;
    this.set({ saving: true, saveError: '' });
    try {
      this.set({ ...await showService.saveNote(this.id, changes), saving: false });
      this.unsaved = null;
      return true;
    } catch (error) {
      this.set({ saving: false, saveError: error.message });
      return false;
    }
  },
  async sendReply() {
    const text = this.reply.get('text').trim();
    if (!text || this.reply.get('sending')) return;
    this.reply.set({ sending: true, error: '' });
    try {
      const entry = await showService.sendReply(this.id, text);
      this.reply.set({ text: '', sending: false });
      this.trigger('entry', entry);
    } catch (error) {
      this.reply.set({ sending: false, error: error.message });
    }
  },
});
