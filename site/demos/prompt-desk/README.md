# Prompt Desk

A stage manager's console for one night at a small puppet theatre, built with Marionette 5, `@mnjs/data` and `@mnjs/html`. The show, the people and the Wi-Fi are fictional. `show-service.js` stands in for a server, including the slow and failing parts.

## Run it

Serve this folder over HTTP and open it. There is nothing to install or build.

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. `index.html` maps the package names to the pinned runtime in `vendor/`.

## Who owns what

| Change something about… | Start in |
| --- | --- |
| The evening: which notes exist, what is selected, live updates | `desk-application.js` |
| One open note: loading its conversation, cancelling, retrying | `note-application.js` |
| A note's data, its unsent reply, unsaved edits, failed requests | `note.js` |
| The list, its tabs, search and keyboard movement | `queue-views.js` |
| The conversation and the note's own details | `note-views.js` |
| The puppet, its costume and its pose | `puppet-view.js` |
| Editing a note, writing a reply | `note-editor.js`, `reply-box.js` |
| The header, clock, readiness lights and layout | `desk-views.js` |
| Requests, delays, failures and the live feed | `show-service.js` |

Three habits hold it together:

- A View updates only its own part. Put new behavior in the View whose element it belongs to.
- Work that must outlive a View lives on the `Note` model, so switching notes loses nothing.
- An Application starts and cancels asynchronous work. Its `prepareStart` gets a signal; pass it on.

## Look something up

- Every guide and API page as Markdown: https://marionettejs.com/docs/llms.txt
- Check `vendor/runtime.json` for the bundled versions. For HTML 2 templates, use the [HTML reference](https://marionettejs.com/docs/packages/html/).

## Try it before you call it done

1. Type a reply, open another note and come back. The draft is still there.
2. Set Backstage Wi-Fi to **Out**, send, set it to **Good**, send again. The reply lands once.
3. Set it to **Slow** and open three notes quickly. Only the last conversation appears.
4. Do the thing you changed, using only the keyboard.
5. Narrow the window to a phone's width and do it again.
