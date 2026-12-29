// A ChatTransport that produces UIMessageChunks entirely in the browser.
export const synthetic = {
  async reconnectToStream() { return null; },
  async sendMessages({ messages, abortSignal }) {
    const text = messages.at(-1).parts[0].text;
    const toolCallId = crypto.randomUUID();
    const chunks = [
      { type: 'start', messageId: crypto.randomUUID() },
      { type: 'text-start', id: 'reply' },
      { type: 'text-delta', id: 'reply', delta: 'Here is ' },
      { type: 'text-delta', id: 'reply', delta: 'your word count.' },
      { type: 'text-end', id: 'reply' },
      { type: 'tool-input-available', toolCallId, toolName: 'countWords', input: { text } },
      { type: 'tool-output-available', toolCallId, output: { count: text.split(/\s+/u).length } },
      { type: 'finish', finishReason: 'stop' }
    ];
    // End the stream normally at either boundary, with no error and no finish.
    const scenario = document.querySelector('#scenario').value;
    if (scenario === 'input') chunks.splice(-2);
    if (scenario === 'output') chunks.pop();
    let timer, abort;
    function cleanup() {
      clearTimeout(timer);
      abortSignal?.removeEventListener('abort', abort);
    }
    return new ReadableStream({
      start(controller) {
        abort = () => {
          cleanup();
          controller.error(abortSignal.reason);
        };
        if (abortSignal?.aborted) return abort();
        abortSignal?.addEventListener('abort', abort);
        function next() {
          if (!chunks.length) {
            cleanup();
            controller.close();
            return;
          }
          controller.enqueue(chunks.shift());
          // Leave the provisional result visible before the simulated EOF.
          timer = setTimeout(next, chunks.length ? 220 : 800);
        }
        next();
      },
      cancel: cleanup
    });
  }
};
