import { listRecipes } from '../site/assets/playground-recipes.js';
import { escapeHtml } from '../scripts/html.mjs';
const initialExercise = listRecipes()[0].nextChange;
const pixelIcon = paths => `<svg viewBox="0 0 64 48" aria-hidden="true" shape-rendering="crispEdges">${paths}</svg>`;
const chooser = {
  'list-detail': { icon: pixelIcon('<path fill="currentColor" d="M14 4h36v40H14z"/><path fill="#111415" d="M18 8h28v32H18z"/><path fill="currentColor" d="M22 12h4v4h-4zm8 0h12v4H30zM22 22h4v4h-4zm8 0h12v4H30zM22 32h4v4h-4zm8 0h12v4H30z"/>'), name: 'TodoMVC', hint: 'Which rows survive a filter?' },
  'owned-widget': { icon: pixelIcon('<path fill="currentColor" d="M46 0h4v4h-4zm-4 4h4v4h-4zm-4 4h4v4h-4zM10 12h44v32H10z"/><path fill="#111415" d="M14 16h36v8H14zm0 12h20v12H14zm26 0h8v8h-8z"/><path fill="currentColor" d="M18 18h20v4H18zm0 12h4v8h-4zm8 0h4v8h-4z"/>'), name: 'Radio Ghostbusters', hint: 'Can a retired radio still listen?' },
  'mission-control': { icon: pixelIcon('<path fill="currentColor" d="M28 0h8v4h-8zm-4 4h16v8H24zm-4 8h24v20H20zm-4 12h4v16h-4zm-4 8h4v12h-4zm32-8h4v16h-4zm4 8h4v12h-4zM24 36h4v8h-4zm12 0h4v8h-4zm-8 4h8v8h-8z"/><path fill="#111415" d="M28 12h8v8h-8z"/>'), name: 'Cheese Patrol', hint: 'Can a cancelled flight still land?' },
};
export const examples = {
  title: 'Interactive demos — Marionette 5',
  description: 'Try small Marionette apps, follow their source, and choose the next change for your agent. Lists, widget cleanup, cancellation, and Application readiness.',
  active: 'examples',
  body: `<section class="examples-page" id="examples">
    <header class="examples-intro"><div><p class="eyebrow">THE DEMONSTRATION PROGRAMME</p><h1>Pull a string.<br><em>Follow it back.</em></h1></div><p>Run a show, change a list, retire a radio or cancel a launch. Try an app, follow its running source, then give your agent the next change.</p></header>
    <a class="flagship" href="/demos/prompt-desk/"><img src="/assets/prompt-desk/still.webp" width="1280" height="680" alt="" loading="lazy"><span class="flagship-copy"><span class="eyebrow">FEATURED DEMO</span><strong>Prompt Desk</strong><span>Get the dragon out of the chandelier before curtain. See which View owns each part of the console, then try an agent’s six-file change.</span><span class="flagship-go">Open Prompt Desk →</span></span></a>
    <header class="examples-smaller"><h2>Short examples</h2><p>Follow a row through a filter, release a widget, then cancel work already in flight.</p></header>
    <ol class="example-journey" aria-label="Explore a demo"><li><strong>Try the behavior</strong><span>Add a todo, replace a radio, or interrupt a launch.</span></li><li><strong>Follow the source</strong><span>The reading trail takes you to the method behind the action.</span></li><li><strong>Direct the next change</strong><span>Download a demo for your agent, or edit and run it here.</span></li></ol>
    <section class="example-chooser" id="example-chooser" aria-label="Choose a demo"><div class="example-cards">${listRecipes().map((recipe, index) => `<button id="${recipe.id}" data-example-id="${recipe.id}" class="demo-card" type="button" aria-pressed="false"><span class="example-number" aria-hidden="true">0${index + 1}</span><span class="example-card-copy"><strong>${chooser[recipe.id].name}</strong><small>${chooser[recipe.id].hint}</small></span><span class="example-icon" aria-hidden="true">${chooser[recipe.id].icon}</span></button>`).join('')}</div></section>
    <section class="example-workbench" aria-label="Interactive example">
      <header class="example-heading"><div><p class="eyebrow">ON THE BENCH</p><h2 id="example-title">TodoMVC, one View at a time</h2></div><div><button data-example-restart type="button">Reset example</button><button data-example-download type="button">Download project ↓</button><button data-example-codepen form="example-codepen" type="submit" disabled>View on CodePen ↗</button></div></header>
      <p id="example-status" role="status">Preparing the example…</p><pre id="example-errors" role="alert" hidden></pre>
      <div class="example-preview" aria-label="Running example"></div>
      <section class="example-source" aria-labelledby="example-source-title"><h3 id="example-source-title">Follow the strings</h3><p>Pick a step below to jump to the code behind an action. See which View owns the interaction and which Region manages the change. Edit the source and run your changes here, or download the project for your agent.</p><nav id="example-reading-guide" aria-label="Source reading trail"></nav><p id="example-reading-location" role="status"></p><div class="example-source-tabs" role="tablist" aria-label="Example source files"><button type="button" role="tab" id="example-js-tab" aria-selected="true" aria-controls="example-js-panel">app.js</button><button type="button" role="tab" id="example-css-tab" aria-selected="false" aria-controls="example-css-panel" tabindex="-1">style.css</button><button type="button" role="tab" id="example-lesson-tab" aria-selected="false" aria-controls="example-lesson-panel" tabindex="-1">lesson.js</button></div><div role="tabpanel" id="example-js-panel" aria-labelledby="example-js-tab"><label for="example-code" class="sr-only">Example JavaScript</label><textarea id="example-code" spellcheck="false" maxlength="60000"></textarea></div><div role="tabpanel" id="example-css-panel" aria-labelledby="example-css-tab" hidden><label for="example-css" class="sr-only">Example CSS</label><textarea id="example-css" spellcheck="false" maxlength="20000"></textarea></div><div role="tabpanel" id="example-lesson-panel" aria-labelledby="example-lesson-tab" hidden><label for="example-lesson" class="sr-only">Lesson JavaScript</label><textarea id="example-lesson" spellcheck="false" maxlength="60000"></textarea></div><button data-example-run type="button">Run my changes ↗</button></section>
      <p class="example-export-note">CodePen runs the current module project. Download includes its source files, HTML, CSS, and runtime. Your Backstage app is separate.</p><nav id="example-docs" aria-label="Related documentation"></nav>
      <form id="example-codepen" action="https://codepen.io/pen/define" method="POST" target="_blank" rel="noopener noreferrer" hidden><input name="data" type="hidden"></form>
    </section>

    <section class="example-next" aria-labelledby="example-next-title"><div><p class="eyebrow">YOUR NEXT DIRECTION</p><h2 id="example-next-title">Same app.<br><em>New request.</em></h2></div><div><p>Download the selected demo and give your agent this small change, or choose your own:</p><blockquote id="example-next-request">${escapeHtml(initialExercise.request)}</blockquote><p id="example-next-acceptance">${escapeHtml(initialExercise.acceptance)}</p><p>Have your agent read the selected app and lesson modules, find the owners of the changing parts, and build the requested behavior. Use the checks above to try it together, then follow the changed code. The <a href="/docs/agent-start/">agent docs</a> route implementation questions to the relevant contract.</p><p>To connect these patterns in one application, the <a href="/docs/records/">Records guide</a> connects loading, selection, retry, and closing a feature. Its source gives your agent a practical example to work from.</p></div></section>

    <noscript><p>The interactive examples need JavaScript. Read the <a href="/docs/api/region/">Region guide</a> or <a href="/docs/api/application/">Application guide</a>.</p></noscript>
  </section>`
};

// A static playbill for Sir Splinter. The live cast stays on the demo page.
const playbill = `<svg class="home-playbill" viewBox="0 0 480 278" aria-hidden="true">
  <rect width="480" height="278" fill="#ffd45e"/>
  <path fill="#c92a19" d="M0 0h480v23${'a12 12 0 0 1-24 0'.repeat(20)}Z"/>
  <g fill="#17131f" font-family="Futura, 'Century Gothic', 'Trebuchet MS', sans-serif" font-size="52" font-weight="700" letter-spacing="-2.4">
    <text x="28" y="95">No</text><text x="28" y="143">Strings</text><text x="28" y="191">Attached</text>
  </g>
  <text x="30" y="244" fill="#17131f" font-family="monospace" font-size="13" letter-spacing="1">THE LITTLE WOODEN PLAYHOUSE</text>
  <g transform="translate(292 38) scale(.65)" stroke="#17131f" fill="none">
    <path d="M100 30 106 120M148 30 34 142M40 30 172 256M74 30 62 258M126 30 122 302" stroke-width="1.3"/>
    <path d="M34 26H166M100 8V46" stroke="#784a22" stroke-width="10" stroke-linecap="round"/>
    <path d="M80 198 34 142M120 198 172 256M88 262 62 258 34 284M112 262 122 302 128 346" stroke="#a9a5b8" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#ffc93c" stroke-width="2"><circle cx="34" cy="142" r="6"/><circle cx="172" cy="256" r="6"/><circle cx="62" cy="258" r="6"/><circle cx="122" cy="302" r="6"/></g>
    <path d="M74 186h52l-4 84H78z" fill="#e9e7ef" stroke-width="3"/>
    <g transform="translate(106 150) rotate(-20)">
      <path d="M2-24Q-8-58 30-54 12-44 14-24z" fill="#d6301f" stroke="none"/>
      <path d="M-26-26h52v32q0 24-26 24T-26 6z" fill="#e9e7ef" stroke-width="3"/>
      <path d="M-26-6h52" stroke-width="8"/><path d="M-9 8v12M0 8v14M9 8v12" stroke-width="3"/>
    </g>
  </g>
</svg>`;

export const demosInvitation = `
<section class="home-demos" id="demos" aria-labelledby="home-demos-title">
  <div class="hero-ambient" aria-hidden="true"><div class="hero-ambient-light"></div><div class="hero-ambient-texture"></div></div>
  <a class="home-demos-copy" href="/demos/prompt-desk/">
    <div><p class="eyebrow">FEATURED DEMO</p><h2 id="home-demos-title">Prompt <em>Desk</em></h2>
      <p>Run the show for <em>No Strings Attached</em>. See how an agent added shift handover, then ask yours for an <strong>Unclaimed</strong> tab to find notes nobody’s taken.</p>
      <span class="text-link">Open Prompt Desk →</span>
    </div>
    ${playbill}
  </a>
  <div class="home-demos-more"><p class="eyebrow">THREE SHORT EXAMPLES</p><a class="text-link" href="/demos/">Explore the demos →</a></div>
  <div class="home-demo-cards">${listRecipes().map(recipe => `<a class="demo-card" href="/demos/#${recipe.id}"><span class="example-icon" aria-hidden="true">${chooser[recipe.id].icon}</span><span class="example-card-copy"><strong>${chooser[recipe.id].name}</strong><small>${chooser[recipe.id].hint}</small></span></a>`).join('')}</div>
</section>`;
