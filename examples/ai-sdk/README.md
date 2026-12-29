# Keep interrupted AI SDK replies out of chat history

A word count can appear before a reply finishes. Try cutting the reply off at that point. The count disappears, the previous conversation stays put and you can keep typing in the same input.

This local JavaScript example uses Marionette 5.3.0, `@mnjs/html` 2.0.0 and Vercel AI SDK (`ai`) 7.1.22. It simulates a tool result in the browser. You need no API key, model or server.

## Run locally

Use Git with sparse checkout, Node 24.15.0 or newer within 24.x and npm 11. From a new working directory, copy these commands. If you already have the website source, start in `examples/ai-sdk` and run just the two npm commands.

```sh
git clone --depth 1 --sparse https://github.com/marionettejs/marionettejs.com.git marionette-stream
cd marionette-stream
git sparse-checkout set examples/ai-sdk
cd examples/ai-sdk
npm ci --ignore-scripts --strict-peer-deps --engine-strict
npm run build
```

In the folder you just built, open `index.html` in Firefox. Keep the generated `dist` folder beside it. The page runs directly from disk.

1. With **Complete** selected, send `one two three`. Wait for **Words · 3** and **Saved turns · 1**.
2. Choose **Cut off after count** and send `cut short`. Start typing your next message. **Words · 2** appears briefly, then the incomplete pair disappears. The first turn and your unsent draft remain.
3. Choose **Complete**, send the draft and press **Stop** while the reply streams. The last completed turn is still there. **New chat** clears the conversation and keeps any unsent draft. History lives only in memory.

## Follow a turn

- In [main.js](main.js), the Region displays one `Conversation` View. Its template updates the transcript without replacing the input. `ChatApplication` keeps completed messages separately from the preview.
- In [synthetic.js](synthetic.js), compare the chunks for a complete reply and a cutoff. The SDK’s [stream reader](https://ai-sdk.dev/docs/reference/ai-sdk-ui/read-ui-message-stream) can stop yielding snapshots even when the source omitted its `finish` chunk. This example commits a pair only after a clean end, an accepted finish reason (`stop` or absent) and at least one static `countWords` call, with every tool part being a completed `countWords` call containing a non-preliminary, nonnegative safe-integer count. Other tools, including dynamic tools, are outside this simulator’s completion policy.
- Stop, restart and View destruction signal cancellation of the pending local read. A late response cannot overwrite a newer turn. A remote service might continue work after a client aborts. With a real transport, define completion for your own tools and handle credentials, validation and tool authorization on the server. This simulator has no approval flow or reconnection.

## Optional browser checks

```sh
npm run browser
npm test
```

The first command downloads Playwright’s Firefox if needed. Tests default to Firefox. For Chromium on a POSIX shell, run `npm run browser:chromium`, then `PLAYWRIGHT_BROWSER=chromium npm test`. An existing compatible executable can be selected with `PLAYWRIGHT_BROWSER_EXECUTABLE=/path/to/browser` instead of downloading a browser. [test.js](test.js) checks the built page, including draft selection, the history sent on the next turn, early endings and teardown.

The [MIT notice](LICENSE) accompanies this example. Dependencies retain their own licenses.
