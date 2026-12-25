// The stage around Prompt Desk, the flagship page and Backstage's strings.
// Run npm run build first.
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import AdmZip from 'adm-zip';
import { chromium } from 'playwright';
import { runtime } from '../../site/assets/workshop-starter.js';
import { builtSite } from './built-site.mjs';
import { staticServer } from './static-server.mjs';

const { base, close } = await builtSite();
const browser = await chromium.launch({ headless: true });
const only = process.env.STAGE_ONLY;
const failures = [];
const checks = [];
const check = (name, body, options = {}) => checks.push({ name, body, options });

async function visit(path, { width = 1440, height = 1000, setup, ...context } = {}) {
  const session = await browser.newContext({ viewport: { width, height }, ...context });
  const page = await session.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(6000);
  await page.route(url => url.origin !== new URL(base).origin, route => route.abort());
  await setup?.(page);
  await page.goto(base + path);
  return { page, errors, session };
}
const running = page => page.locator('.stage-host .entry').first().waitFor({ state: 'attached' });
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

check('the cord shows who owns what, and lets go cleanly', async page => {
  await running(page);
  const cord = page.locator('[data-cord]');
  await cord.focus();
  await page.keyboard.press('Enter');
  assert.equal(await cord.getAttribute('aria-pressed'), 'true');
  const tree = await page.evaluate(() => window.MarionetteStage.inspect().ownership.join('\n'));
  assert.match(tree, /^\[Application desk\]\n  View \.desk/);
  assert.match(tree, /\n    note: \[Application note\]\n      View \.note/);
  const source = page.locator('.strings-source');
  await page.locator('.strings-roots button', { hasText:'desk' }).focus();
  assert.equal(await source.innerText(), 'desk-application.js L9');
  await page.locator('.strings-branches button', { hasText:'desk view' }).focus();
  assert.equal(await source.innerText(), 'desk-views.js L106');
  await page.locator('.strings-roots button', { hasText:'note' }).focus();
  assert.equal(await source.innerText(), 'note-application.js L8');
  await page.locator('.strings-branches button', { hasText:'note view' }).focus();
  assert.equal(await source.innerText(), 'note-views.js L91');
  assert.match(await page.locator('.strings-detail').innerText(), /NoteView · View · Region note/);
  await page.locator('.strings-roots button', { hasText:'queue' }).focus();
  await page.locator('.strings-branches button', { hasText:'list' }).focus();
  assert.match(await page.locator('.strings-detail').innerText(), /NoteList · CollectionView · 13 rows · Region list/);
  assert.match(await page.locator('.strings-source').innerText(), /queue-views.js L65/);
  await page.locator('.note-row-button').nth(2).click();
  await page.locator('.ledger-text', { hasText: /^\d+ of \d+ Views carried over without rendering\./ }).waitFor();
  const [kept, all] = (await page.locator('.ledger-text strong').innerText()).match(/\d+/g).map(Number);
  assert.ok(kept / all > .7, `${kept} of ${all} stayed`);
  assert.equal(await page.locator('.ledger-cells i').count(), all);
  await cord.click();
  assert.equal(await page.locator('.strings-layer').count(), 0);
  // The ownership toggle is a native keyboard control.
  await cord.focus();
  await page.keyboard.press('Space');
  await page.locator('.strings-layer').waitFor({ state: 'attached' });
  assert.equal(await cord.getAttribute('aria-pressed'), 'true');
}, { path: '/demos/prompt-desk/' });

check('the cast responds to edits, completion and note changes', async page => {
  await running(page);
  const puppet = page.locator('.puppet svg');
  assert.equal(await puppet.getAttribute('data-pose'), 'now');
  await page.locator('.note-summary .edit').click();
  await page.locator('[name=urgency]').selectOption('curtain');
  await page.locator('.note-editor .primary').click();
  await page.locator('.note-summary').waitFor();
  assert.equal(await puppet.getAttribute('data-pose'), 'curtain');
  await page.locator('.note-summary .resolve').click();
  await page.locator('.puppet [data-pose=done]').waitFor();
  await page.locator('.note-row-button', {hasText:'Gerald is stuck'}).click();
  assert.equal(await puppet.getAttribute('data-pose'), 'now');
  assert.equal(await page.locator('.puppet').getAttribute('aria-hidden'), 'true');
}, {path:'/demos/prompt-desk/'});

check('a long title leaves room to read, edit and reply on a phone', async page => {
  await running(page);
  await page.locator('.note-row-button', {hasText:'The Wolf won’t'}).tap();
  await page.locator('.entry').first().waitFor();
  assert.ok(await page.locator('.entries-region').evaluate(el => el.clientHeight >= 100));
  await page.locator('.note-summary .edit').tap();
  await page.locator('[name=title]').fill('The bonnet is back');
  await page.locator('.note-editor .primary').tap();
  await page.locator('.note-summary h3', {hasText:'The bonnet is back'}).waitFor();
  await page.locator('#reply-text').fill('Test draft');
  assert.equal(await page.locator('.note').evaluate(el => el.scrollWidth <= el.clientWidth), true);
}, {path:'/demos/prompt-desk/',width:320,height:640,hasTouch:true});

check('typing with the strings showing keeps the field, the caret and the count', async page => {
  await running(page);
  await page.locator('[data-cord]').click();
  await page.locator('#reply-text').click();
  await page.keyboard.type('On my way');
  assert.equal(await page.locator('#reply-text').inputValue(), 'On my way');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'reply-text');
  await page.locator('.ledger-text', { hasText: /^2[6-7] of 28 Views carried over without rendering\./ }).waitFor();
}, { path: '/demos/prompt-desk/' });

check('striking the set leaves nothing, and the desk reopens', async page => {
  await running(page);
  await page.locator('[data-strike]').click();
  await page.getByText('No active Views.').waitFor();
  assert.equal(await page.locator('.ledger-cells i').count(), 0);
  assert.deepEqual(await page.evaluate(() => window.MarionetteStage.inspect().ownership), []);
  await page.getByRole('button', { name: 'Restart app' }).click();
  await running(page);
  assert.ok((await page.evaluate(() => window.MarionetteStage.inspect().ownership)).some(line => line.includes('[Application note]')));
}, { path: '/demos/prompt-desk/' });

check('the demo reduces motion on request and by preference', async page => {
  await running(page);
  await page.locator('[data-cord]').click();
  const animation = () => page.locator('.strings-layer').evaluate(element => getComputedStyle(element).animationName);
  assert.equal(await animation(), 'none');
  assert.equal(await page.locator('.puppet svg').evaluate(el => getComputedStyle(el).animationName), 'none');
}, { path: '/demos/prompt-desk/', reducedMotion: 'reduce' });

for (const path of ['/', '/demos/prompt-desk/', '/demos/']) for (const width of [320, 390, 768, 1024, 1440]) {
  check(`${path} fits ${width}px`, async page => {
    if (path === '/demos/prompt-desk/') { await running(page); await page.locator('[data-cord]').click(); }
    assert.equal(await noOverflow(page), true);
  }, { path, width });
}

check('without JavaScript the pages still make their case', async page => {
  assert.match(await page.locator('h1').innerText(), /Prompt Desk/i);
  assert.equal(await page.locator('.stage-still img').evaluate(image => image.naturalWidth), 1280);
  assert.equal(await page.locator('[data-cord]').isVisible(), false);
  assert.match(await page.locator('.change-request .request').innerText(), /hand them all over/);
  await page.goto(`${base}/demos/prompt-desk/`);
  await page.locator('.diff-set summary', { hasText: 'note.js' }).click();
  assert.match(await page.locator('.diff-set details[open]', { hasText: 'note.js' }).last().innerText(), /async handOver\(assignee\)/);
  assert.match(await page.locator('#source noscript, #source').first().innerText(), /desk-application\.js/);
}, { path: '/demos/prompt-desk/', javaScriptEnabled: false });

check('the page still reads if the desk cannot load', async page => {
  await page.locator('.stage.stage-unavailable').waitFor();
  assert.equal(await page.locator('.stage-still img').isVisible(), true);
  assert.equal(await page.locator('.stage-ledger').isVisible(), false);
  await page.locator('.bench-files button').first().waitFor();
}, { path: '/demos/prompt-desk/', setup: page => page.route(/prompt-desk\/before\.js\?/, route => route.abort()) });

check('the acts switch the app, its source and its download together', async page => {
  await running(page);
  assert.equal(await page.locator('.note-row input[type=checkbox]').count(), 0);
  await page.locator('[data-act-jump]').click();
  await page.locator('.note-row input[type=checkbox]').first().waitFor();
  await page.waitForFunction(() => document.activeElement.dataset.act === 'after');
  await page.locator('#bench-version', { hasText: 'With handover' }).waitFor();
  await page.getByRole('tab', { name: 'queue-views.js' }).click();
  assert.match(await page.locator('.bench-editor textarea').inputValue(), /const Handover = View\.extend/);
  await page.locator('[data-act=before]').click();
  await page.locator('#bench-version', { hasText: 'Original ·' }).waitFor();
  assert.equal(await page.locator('.note-row input[type=checkbox]').count(), 0);
}, { path: '/demos/prompt-desk/' });

check('an edited copy runs in its own frame, reports mistakes and resets', async page => {
  await running(page);
  await page.getByRole('tab', { name: 'show-data.js' }).click();
  const editor = page.locator('.bench-editor textarea');
  const source = await editor.inputValue();
  await editor.fill(source.replace('No Strings Attached', 'No Strings Detached'));
  await page.locator('[data-bench-run]').click();
  const copy = page.frameLocator('.bench-preview iframe');
  await copy.getByText('No Strings Detached').waitFor();
  await copy.locator('.note-row-button').nth(1).click();
  await copy.locator('.entry').first().waitFor();
  assert.equal(await page.locator('.stage-app').getByText('No Strings Attached').count(), 1);
  await editor.fill('export const show = ;');
  await editor.press('ControlOrMeta+Enter');
  await page.locator('#bench-errors', { hasText: 'show-data.js' }).waitFor();
  await page.locator('[data-bench-reset]').click();
  await page.getByRole('tab', { name: 'show-data.js' }).click();
  assert.equal(await page.locator('.bench-editor textarea').inputValue(), source);
}, { path: '/demos/prompt-desk/' });

check('the file list works as tabs from the keyboard', async page => {
  await page.locator('.bench-files button').first().focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('End');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'style.css');
  assert.equal(await page.locator('.bench-files [aria-selected=true]').innerText(), 'style.css');
  assert.equal(await page.locator('.bench-files [tabindex="0"]').count(), 1);
}, { path: '/demos/prompt-desk/' });

check('the downloaded project runs on its own, with the brief an agent needs', async (page, session) => {
  await running(page);
  await page.locator('[data-act=after]').click();
  await page.locator('#bench-version', { hasText: 'With handover' }).waitFor();
  const downloading = page.waitForEvent('download');
  await page.locator('.desk-next [data-bench-download]').click();
  const download = await downloading;
  assert.equal(download.suggestedFilename(), 'prompt-desk-handover.zip');
  const directory = await mkdtemp(join(tmpdir(), 'prompt-desk-download-'));
  const zip = new AdmZip(await download.path());
  for (const entry of zip.getEntries()) {
    await mkdir(dirname(join(directory, entry.entryName)), { recursive: true });
    await writeFile(join(directory, entry.entryName), entry.getData());
  }
  assert.equal(zip.getEntry('source.js'), null);
  assert.match(zip.readAsText('README.md'), /Who owns what[\s\S]*note-application\.js[\s\S]*llms\.txt/);
  const bundled = JSON.parse(zip.readAsText('vendor/runtime.json'));
  assert.equal(bundled.version, '5.3.0');
  assert.deepEqual(bundled, runtime);
  const local = await staticServer({ root: directory, types: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' } });
  try {
    const project = await session.newPage();
    const errors = [];
    project.on('pageerror', error => errors.push(error.message));
    await project.goto(local.base);
    await project.locator('.entry').first().waitFor();
    await project.locator('.note-row').nth(1).getByRole('checkbox').click();
    await project.locator('.handover select').selectOption('Priya Raman');
    await project.locator('.handover button').click();
    await project.locator('.handover').waitFor({ state: 'detached' });
    assert.match(await project.locator('.note-row').nth(1).innerText(), /Priya Raman/);
    assert.deepEqual(errors, []);
  } finally { await local.close(); await rm(directory, { recursive: true }); }
}, { path: '/demos/prompt-desk/', acceptDownloads: true });

check('the handoff prompt follows the chosen request and copies', async page => {
  const prompt = page.locator('#desk-prompt');
  await page.locator('[data-request]', { hasText: 'Snooze' }).click();
  assert.match(await prompt.inputValue(), /snooze a note until the interval/);
  assert.doesNotMatch(await prompt.inputValue(), /five seconds/);
  await prompt.fill('My own request');
  await page.locator('[data-prompt-copy]').click();
  await page.getByText('Copied. Your agent’s turn.').waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'My own request');
}, { path: '/demos/prompt-desk/', permissions: ['clipboard-read', 'clipboard-write'] });

check('Backstage names the owners of whatever app the agent built', async page => {
  await page.waitForFunction(() => window.MarionettePlayground);
  const result = await page.evaluate(() => window.MarionettePlayground.run(window.MarionettePlayground.inspect({ includeSource: true }).draft ?? {}).catch(() => null)
    ?? null);
  if (!result?.preview?.ready) await page.locator('[data-workshop-run]').click();
  const strings = page.locator('[data-workshop-strings]');
  await strings.click();
  const app = page.frameLocator('.workshop-preview iframe');
  await app.locator('.strings-box').first().waitFor({ state: 'attached' });
  await app.locator('.count-victory').first().click();
  await app.locator('.count-victory[aria-pressed=true]').first().waitFor();
  const { preview } = await page.evaluate(() => window.MarionettePlayground.inspect());
  assert.ok(preview.ownership.some(line => /list: CollectionView \.victories \(\d+ rows\)/.test(line)), preview.ownership.join('\n'));
  assert.deepEqual(preview.errors, []);
  await app.locator('.strings-roots button', { hasText:'list' }).focus();
  await app.locator('.strings-source').click();
  // The source request travels over the preview's MessagePort.
  await page.waitForFunction(() => {
    const editor = document.querySelector('#app-code');
    return document.activeElement === editor && editor.value.slice(editor.selectionStart,editor.selectionEnd).includes('VictoryList');
  });
  await strings.click();
  await app.locator('.strings-layer').waitFor({ state: 'detached' });
}, { path: '/#playground' });

check('a delayed or failed source cannot mix versions or discard edits', async page => {
  await running(page);
  const source = page.locator('#bench-panel textarea');
  await source.fill(await source.inputValue() + '\n// original version edit');
  const after = page.locator('[data-act=after]');
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/after.json*', async route => { await gate; await route.abort(); }, { times:1 });
  await after.click();
  assert.equal(await page.locator('[data-act=before]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('[data-bench-download]:enabled').count(), 0);
  release();
  await page.locator('.desk-error', { hasText:'retry' }).waitFor();
  assert.match(await source.inputValue(), /original version edit/);
  await after.click();
  await page.locator('#bench-version', {hasText:'With handover'}).waitFor();
  assert.match(await source.inputValue(), /async handOver/);
  await source.fill(await source.inputValue() + '\n// handover edit');
  await page.locator('[data-act=before]').click();
  await page.locator('#bench-version', {hasText:'Original'}).waitFor();
  assert.match(await source.inputValue(), /original version edit/);
  await after.click();
  await page.locator('#bench-version', {hasText:'With handover'}).waitFor();
  assert.match(await source.inputValue(), /handover edit/);
}, {path:'/demos/prompt-desk/'});

for (const width of [390, 1440]) {
  check(`ownership stays outside the console and opens the reply definition at ${width}`, async page => {
    await running(page);
    await page.locator('[data-cord]').click();
    if (width === 390) await page.locator('.note-row-button').first().click();
    await page.locator('#reply-text').focus();
    await page.locator('.strings-source',{hasText:'reply-box.js'}).waitFor();
    assert.equal(await page.evaluate(() => {
      const y = document.querySelector('.stage-app').getBoundingClientRect().top;
      return [...document.querySelectorAll('.strings-panel button,.strings-detail')].every(b => b.getBoundingClientRect().bottom <= y + .1);
    }), true);
    await page.locator('.strings-source').click();
    assert.match(await page.locator('#bench-panel textarea').evaluate(e => e.value.slice(e.selectionStart,e.selectionEnd)), /const ReplyBox/);
  }, {path:'/demos/prompt-desk/',width});
  check(`one line adds a working Unclaimed tab at ${width}`, async page => {
    await running(page);
    await page.locator('[data-insert]').click();
    await page.locator('[data-bench-run]').click();
    const copy = page.frameLocator('.bench-preview iframe');
    const tab = copy.locator('[value=unclaimed]');
    await tab.click();
    const n = await copy.locator('.note-row').count();
    assert.ok(n > 0);
    await copy.locator('.note-row-button').first().click();
    await copy.locator('.take').click();
    if (width === 390) await copy.locator('.back').click();
    await copy.locator('.note-row').nth(n - 1).waitFor({state:'detached'});
    assert.equal(await copy.locator('.note-row').count(),n - 1);
    assert.equal(await page.locator('.stage-host [value=unclaimed]').count(), 0);
  }, {path:'/demos/prompt-desk/',width});
}
try {
  const queue = checks.filter(({ name }) => !only || name.includes(only));
  assert.ok(queue.length, 'No check matches STAGE_ONLY');
  await Promise.all(Array.from({ length: Number(process.env.BROWSER_WORKERS) || 2 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const { path, ...options } = next.options;
      const { page, errors, session } = await visit(path, options);
      try {
        await next.body(page, session);
        assert.deepEqual(errors, []);
        console.log('PASS', next.name);
      } catch (error) {
        failures.push(next.name);
        console.error('FAIL', next.name, '\n', error.message);
      } finally { await session.close(); }
    }
  }));
} finally { await browser.close(); await close(); }
if (failures.length) process.exitCode = 1;
