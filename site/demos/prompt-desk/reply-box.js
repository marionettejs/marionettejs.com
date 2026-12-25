import { View } from 'marionette';
import { html } from '@mnjs/html';
import { live } from '@mnjs/html/directives/live.js';

export const ReplyBox = View.extend({
  tagName: 'form',
  className: 'reply-box',
  attributes: { 'aria-label': 'Reply' },
  modelEvents: { 'change:sending': 'render', 'change:error': 'render' },
  template: ({ text, sending, error }) => html`
    <label class="sr-only" for="reply-text">Reply</label>
    <textarea id="reply-text" rows="2" maxlength="400" placeholder="Reply to the department…"
      .value=${live(text)} ?readonly=${sending}></textarea>
    <div class="reply-actions">
      <span class="reply-status" role="status">${sending ? 'Sending…' : 'Drafts keep themselves.'}</span>
      <button type="submit" class="primary" aria-disabled=${sending}>${error ? 'Send again' : 'Send'}</button>
    </div>
    ${error ? html`<p class="save-error" role="alert">${error} Your reply is still here.</p>` : ''}`,
  events: {
    'input textarea': 'onInput',
    'keydown textarea': 'onKeydown',
    submit: 'onSubmit',
  },
  onInput({ delegateTarget }) {
    this.model.set('text', delegateTarget.value);
  },
  onKeydown(event) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) this.onSubmit(event);
  },
  onSubmit(event) {
    event.preventDefault();
    this.getOption('note').sendReply();
  },
});
