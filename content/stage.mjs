// One running Prompt Desk, hung from the same batten wherever it appears.
export const stage = ({ version = 'before', label = 'Prompt Desk, a running Marionette application' } = {}) => `
<div class="stage" id="demo" data-stage data-version="${version}">
  <div class="desk-tools">
    <div class="act-switch" role="group" aria-label="Running version">
      <button type="button" data-act="before" aria-pressed="true" disabled>Original</button>
      <button type="button" data-act="after" aria-pressed="false" disabled>With handover</button>
    </div>
    <span id="act-note" role="status"></span>
    <button type="button" class="cord" data-cord aria-pressed="false" disabled><svg aria-hidden="true" width="24" height="19" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 19"><path d="M12 5v4M4 14V9h16v5"/><circle cx="12" cy="3" r="2"/><circle cx="4" cy="16" r="2"/><circle cx="20" cy="16" r="2"/></svg><span class="cord-label">Show the strings</span></button>
  </div>
  <div class="desk-error" role="alert"></div>
  <div class="stage-surface" role="group" aria-label="${label}">
    <div class="stage-app"><picture class="stage-still"><source media="(max-width: 760px)" srcset="/assets/prompt-desk/still-narrow.webp"><img src="/assets/prompt-desk/still.webp" width="1280" height="680" alt="Prompt Desk: a stage manager’s list of notes beside the open note, with a countdown to curtain."></picture></div>
  </div>
  <div class="stage-ledger" hidden>
    <div class="ledger-cells" aria-hidden="true"></div>
    <p class="ledger-text"></p>
    <button type="button" class="stage-strike" data-strike>Stop app</button>
  </div>
  <noscript><p class="stage-note">Enable JavaScript to run the console. You can read the source and full patch below.</p></noscript>
</div>`;
