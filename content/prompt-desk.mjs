import { readFileSync, readdirSync } from 'node:fs';
import { diffMarkup, parsePatch } from '../scripts/source-markup.mjs';
import { escapeHtml as escape } from '../scripts/html.mjs';
import { stage } from './stage.mjs';
import run from './prompt-desk/run.json' with { type: 'json' };


const readable = readdirSync(new URL('../site/demos/prompt-desk/', import.meta.url)).filter(name => name.endsWith('.js')).sort();
const change = parsePatch(readFileSync(new URL('./prompt-desk/handover.patch', import.meta.url), 'utf8'));
const total = key => change.reduce((sum, file) => sum + file[key], 0);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const stats = `${plural(change.length, 'file')}, <ins>+${total('added')}</ins> <del>−${total('removed')}</del>`;

const arrow = `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 14 14 2M3 2h11v11"/></svg>`;

const nextRequests = [
  ['Undo', 'When I mark a note done, give me five seconds to undo it. Don’t move my focus, and don’t send anything until the five seconds are up.'],
  ['Snooze', 'Let me snooze a note until the interval. It should leave the open list now, and come back at the top when the interval starts.'],
  ['Show log', 'Keep a running log of everything that changed tonight, in a panel I can open and close. It should keep filling while it’s closed.'],
];

export const promptDesk = {
  route: '/demos/prompt-desk/',
  title: 'Prompt Desk: a running app and a real agent change — Marionette 5',
  description: 'A stage manager’s show-night console built with Marionette. Run it, see which View owns what, then read the diff from one real agent request.',
  active: 'examples',
  body: `
<article class="desk-page" data-prompt-desk>
  <header class="desk-intro">
    <div><p class="eyebrow"><a href="/demos/">DEMOS</a> / MARIONETTE 5</p>
    <h1>Prompt <em>Desk</em></h1></div>
    <div><p class="desk-lede">You’re the stage manager. Sir Splinter can’t stop saluting and the dragon’s in the chandelier. Start a reply, switch notes and come back to your draft.</p>
    <nav aria-label="Explore Prompt Desk"><a href="#source">Edit source</a><a href="#change">Agent change</a><a href="#next">Download</a><a href="/#playground">Backstage ${arrow}</a></nav></div>
  </header>
  <noscript><style>.desk-tools,.desk-next,[data-insert],[data-act-jump]{display:none!important}</style></noscript>
  ${stage()}
  <section class="desk-source" id="source" aria-labelledby="source-title">
    <header><div><p class="eyebrow">QUEUE-VIEWS.JS</p><h2 id="source-title">Add an Unclaimed filter</h2></div>
    <div><p>Give the crew an <strong>Unclaimed</strong> tab for open notes without an owner. One line drives both the count and the filter. Run your copy, take a note and watch it leave the list.</p>
    <button type="button" class="text-link" data-insert disabled>Add the line in my copy</button></div></header>
    <div class="desk-bench example-source" hidden>
      <div class="bench-bar"><span id="bench-version" role="status"></span><div><button type="button" data-bench-reset>Reset copy</button><button type="button" data-bench-download>Download project ↓</button><button type="button" class="bench-run" data-bench-run>Run my copy ${arrow}</button></div></div>
      <div class="bench-body"><div class="bench-files" role="tablist" aria-label="Project files" aria-orientation="vertical"></div><div class="bench-editor"></div></div>
      <p class="bench-status" id="bench-status" role="status"></p><pre class="bench-errors" id="bench-errors" role="alert" hidden></pre>
      <div class="bench-preview"></div>
    </div>
    <noscript><p>The editor needs JavaScript. Read the files as they are: ${readable.map(name => `<a href="/demos/prompt-desk/${name}">${name}</a>`).join(', ')}.</p></noscript>
  </section>

  <section class="desk-change" id="change" aria-labelledby="change-title">
    <header><p class="eyebrow">RECORDED AGENT CHANGE</p><h2 id="change-title">Hand over open notes</h2></header>
    <div class="change-record">
      <div class="change-request"><h3>The stage manager’s request</h3><blockquote class="request"><p>${escape(run.request)}</p></blockquote>
        <button type="button" class="button" data-act-jump="after" disabled>Try handover <span aria-hidden="true">↑</span></button></div>
      <div class="change-facts"><h3>What happened</h3><ol>${run.story.map(({ title, text }) => `<li><strong>${title}</strong><span>${text}</span></li>`).join('')}</ol></div>
    </div>
    <p>After the recorded run, we updated the UI bindings and keyboard navigation in both versions and added the puppet cast and stage design for <em>No Strings Attached</em>. The patch below compares the two projects you can download here.</p>
    <h3 class="diff-title">The whole diff <small>${stats} · <a href="/demos/prompt-desk/handover.patch">as a patch</a></small></h3>
    <div class="diff-set">${change.map(({ name, isNew, added, removed, lines }, index) => `<details><summary><code>${name}</code>${isNew ? '<span>new</span>' : ''}<small><ins>+${added}</ins> <del>−${removed}</del></small></summary>${diffMarkup(lines)}</details>`).join('')}</div>
    <div class="change-checks"><div><h3>What we checked</h3><p>${run.checks.intro}</p><ul>${run.checks.passed.map(item => `<li>${item}</li>`).join('')}</ul></div>
      <div><h3>About the run</h3><p>${run.provenance}</p><p><a class="text-link" href="/case-studies/realworld/">For a whole application, with measurements, read the RealWorld study →</a></p></div></div>
  </section>

  <section class="desk-next" id="next" aria-labelledby="next-title">
    <header><p class="eyebrow">DOWNLOAD &amp; CONTINUE</p><h2 id="next-title">Give your agent a change</h2><p>Download <strong data-download-version>Original</strong> with your edits. Unzip it and run <code>python3 -m http.server 8000</code> in that folder. Open <code>localhost:8000</code> or give your agent the folder and prompt.</p></header>
    <div class="next-requests" role="group" aria-label="Choose a request">${nextRequests.map(([title, text], index) => `<button type="button" data-request aria-pressed="${index === 0}" disabled><strong>${title}</strong><span>${text}</span></button>`).join('')}</div>
    <div class="next-prompt"><label for="desk-prompt">Edit your brief</label><textarea id="desk-prompt" rows="9" spellcheck="false">${escape(handoffPrompt(nextRequests[0][1]))}</textarea><div><button type="button" class="button" data-prompt-copy disabled>Copy prompt <span aria-hidden="true">↗</span></button><button type="button" class="text-link" data-bench-download disabled>Download project ↓</button><p id="prompt-status" role="status"></p></div></div>
  </section>

  <footer class="desk-end"><a href="/#playground">Build in Backstage ${arrow}</a><a href="/docs/quick-start/">Quick start</a><a href="/docs/agent-start/">Agent setup</a></footer>
</article>`,
};

function handoffPrompt(request) {
  return `This folder is Prompt Desk, a small app built with Marionette 5. Read README.md first: it says who owns what and how to run it.

Make this change:

${request}

Read the modules involved before you edit, and look up any Marionette API you use at https://marionettejs.com/docs/llms.txt. Put the change with the parts that already own that behavior. Try it in a browser, then show me the running app and the diff, and tell me anything you couldn’t check.`;
}
