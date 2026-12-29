import { Application, Region, View } from 'marionette';
import HtmlDomApi from '@mnjs/html/marionette';
import { html } from '@mnjs/html';
import { isToolUIPart, readUIMessageStream } from 'ai/ui';
import { synthetic } from './synthetic.js';

function hasCount(part) {
  return part.type === 'tool-countWords' && part.state === 'output-available'
    && Number.isSafeInteger(part.output?.count) && part.output.count >= 0;
}

function renderPart(part) {
  if (part.type === 'text') return part.text;
  if (part.type !== 'tool-countWords') return '';
  if (part.state === 'output-error') return html`<aside>Word count failed.</aside>`;
  if (part.state !== 'output-available') return html`<aside>Counting…</aside>`;
  return html`<aside>Words · ${hasCount(part) ? part.output.count : 'Unavailable'}</aside>`;
}

const Conversation = View.extend({
  templateContext() { return this.screen; },
  template: ({ messages = [], busy = false, status = 'Ready', saved = 0 }) => html`
    <header>
      <strong>Saved turns · ${saved}</strong>
      <button class="reset" type="button">New chat</button>
    </header>
    <section aria-label="Conversation">${messages.map(message => html`
      <article><strong>${message.role === 'user' ? 'You' : 'Assistant'}</strong>
        <div>${message.parts.map(renderPart)}</div>
      </article>`)}</section>
    <form>
      <input aria-label="Message" placeholder="Type a sentence" required>
      <button type="submit" ?disabled=${busy}>Send</button>
      <button type="button" ?disabled=${!busy}>Stop</button>
    </form>
    <p role="status">${status}</p>`,
  events: {
    'submit form'(event) {
      event.preventDefault();
      const input = this.el.querySelector('input');
      const text = input.value.trim();
      if (!text || this.screen?.busy) return;
      input.value = '';
      this.trigger('send', text);
    },
    'click form [type=button]'() { this.trigger('cancel'); },
    'click .reset'() { this.trigger('reset'); }
  },
  update(messages, busy, status) {
    const saved = busy ? this.screen?.saved ?? 0 : messages.length / 2;
    this.screen = { messages, busy, status, saved };
    this.render();
  },
  onBeforeDestroy() { this.trigger('release'); }
}).setDomApi(HtmlDomApi);

export const ChatApplication = Application.extend({
  viewEvents: { send: 'send', cancel: 'cancel', release: 'release', reset: 'restart' },
  onStart() {
    this.release();
    this.messages = [];
    this.chatId = crypto.randomUUID();
    // A new chat resets the transcript but keeps an unsent draft in the composer.
    const view = this.getView();
    if (view) view.update([], false, 'Ready');
    else this.showView(new Conversation());
  },
  release() {
    if (!this.request) return;
    this.request.abort();
    this.request = null;
  },
  cancel() {
    this.release();
    this.getView().update(this.messages, false, 'Stopped');
  },
  onBeforeStop() { this.release(); },
  onBeforeDestroy() { this.release(); this.getOption('transport').close?.(); },

  async send(text) {
    if (this.request) return;
    const view = this.getView();
    const request = this.request = new AbortController();
    const user = { id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text }] };
    const messages = [...this.messages, user];
    let status = 'Ready';
    view.update(messages, true, 'Sending…');
    try {
      const stream = await this.getOption('transport').sendMessages({
        chatId: this.chatId, messages, trigger: 'submit-message',
        messageId: undefined, abortSignal: request.signal
      });
      if (request.signal.aborted) {
        await stream.cancel();
        return;
      }
      // Snapshots alone cannot distinguish a complete response from an early EOF.
      let finished = false;
      const chunks = stream.pipeThrough(new TransformStream({
        transform(chunk, controller) {
          if (chunk.type === 'finish') {
            finished = chunk.finishReason == null || chunk.finishReason === 'stop';
          }
          controller.enqueue(chunk);
        }
      }), { signal: request.signal });
      let reply;
      for await (const snapshot of readUIMessageStream({ stream: chunks, terminateOnError: true })) {
        request.signal.throwIfAborted();
        reply = snapshot;
        view.update([...messages, reply], true, 'Streaming…');
      }
      request.signal.throwIfAborted();
      const tools = reply?.parts.filter(isToolUIPart) ?? [];
      const completeCounts = tools.length > 0 && tools.every(part => hasCount(part) && part.preliminary !== true);
      if (!finished || !completeCounts) throw new Error('Incomplete response');
      this.messages = [...messages, reply];
    } catch {
      // The SDK can report an error while the source is still open.
      request.abort();
      status = 'Incomplete reply. Turn discarded.';
    } finally {
      if (this.request === request) {
        this.request = null;
        if (!view.isDestroyed()) view.update(this.messages, false, status);
      }
    }
  }
});

export const app = new ChatApplication({ transport: synthetic });
export const ready = app.start({ region: new Region({ el: '#app' }) });
