// Runs the published Prompt Desk through a stage manager's evening, before and
// after the recorded agent change. Run npm run build first.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { builtSite } from './built-site.mjs';

const { base, close } = await builtSite();
const browser = await chromium.launch({ headless: true });
const only = process.env.PROMPT_DESK_ONLY;
const failures = [];
const journeys = [];
const journey = (name, body, { acts = ['before', 'after'], width = 1300 } = {}) =>
  acts.forEach(act => journeys.push({ name: `${act}: ${name}`, act, width, body }));

async function openDesk(act, width) {
  const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(6000);
  await page.route(url => url.origin !== new URL(base).origin, route => route.abort());
  await page.goto(`${base}/demos/prompt-desk/`);
  await page.locator(`[data-act=${act}]`).click();
  await page.locator(`.stage[data-version=${act}] .entry`).first().waitFor({ state: 'attached' });
  await page.locator(`[data-act=${act}][aria-pressed=true]`).waitFor();
  await page.evaluate(async act => {
    const { bundles } = JSON.parse(document.querySelector('#stage-config').textContent);
    window.service = (await import(bundles[act].script)).showService;
  }, act);
  const desk = page.locator('.stage-app');
  return {
    page, desk, errors, context,
    row: id => desk.locator('.note-row', { has: page.locator('.dept', { hasText: id }) }),
    open(id) { return this.row(id).locator('.note-row-button').click(); },
    wifi: value => page.evaluate(value => window.service.setConnection(value), value),
    pauseFeed: () => page.evaluate(() => window.service.setPaused(true)),
    active: () => page.evaluate(() => {
      const { id, name, className, textContent, value, selectionStart, selectionEnd } = document.activeElement;
      return { id, name, className, text: textContent, value, selectionStart, selectionEnd };
    }),
    // Lets chosen saves fail and records every call, like an unreliable network would.
    watchSaves: (failing = []) => page.evaluate(failing => {
      window.failing = new Set(failing); window.saves = [];
      const save = window.service.saveNote;
      window.service.saveNote = (id, changes) => {
        window.saves.push([id, changes]);
        return window.failing.has(id) ? new Promise((_, reject) => setTimeout(() => reject(new Error('The backstage Wi-Fi dropped.')), 60)) : save(id, changes);
      };
    }, failing),
    tick(id) { return this.row(id).getByRole('checkbox').click(); },
    ticked: () => desk.locator('.note-row', { has: page.getByRole('checkbox', { checked: true }) }).locator('.dept').allInnerTexts(),
    async handOver(person) {
      if (person) await desk.locator('.handover select').selectOption(person);
      await desk.locator('.handover button[type=submit]').click();
    },
  };
}

journey('a slow conversation cannot arrive in the note opened after it', async ({ desk, open, page, pauseFeed, wifi, row }) => {
  await pauseFeed(); await wifi('slow');
  await row('STG-19').locator('.note-row-button').click();
  await desk.getByText('Fetching the conversation').waitFor();
  await wifi('good');
  await row('LX-33').locator('.note-row-button').click();
  await desk.getByText('Is it a mysterious hook?').waitFor();
  await page.waitForTimeout(2800);
  assert.equal(await desk.locator('.note-summary h3').innerText(), 'The moon rises backwards in cue 112');
  assert.equal(await desk.getByText('tall ladder').count(), 0);
});

journey('a failed load can be retried around a half-written reply', async ({ desk, wifi, row }) => {
  await wifi('out');
  await row('WRD-12').locator('.note-row-button').click();
  await desk.getByText('Everything else still works').waitFor();
  await desk.locator('#reply-text').fill('half a thought');
  const box = await desk.locator('#reply-text').elementHandle();
  await wifi('good');
  await desk.locator('.entries-error button').click();
  await desk.getByText('He would like a hat as well').waitFor();
  assert.equal(await desk.locator('#reply-text').inputValue(), 'half a thought');
  assert.ok(await box.evaluate(element => element.isConnected));
});

journey('a draft survives switching, a failed reply is kept, and the retry lands once', async ({ desk, page, pauseFeed, wifi, row }) => {
  await pauseFeed();
  const reply = desk.locator('#reply-text');
  await reply.fill('Bringing the torch.');
  await row('LX-33').locator('.note-row-button').click();
  assert.equal(await row('AUT-07').locator('.flag').innerText(), 'Draft');
  assert.equal(await reply.inputValue(), '');
  await row('AUT-07').locator('.note-row-button').click();
  assert.equal(await reply.inputValue(), 'Bringing the torch.');
  await desk.locator('.entry').first().waitFor();
  await wifi('out');
  await desk.locator('.reply-box .primary').click();
  await desk.getByText('Your reply is still here').waitFor();
  assert.equal(await row('AUT-07').locator('.flag').innerText(), 'Not sent');
  await wifi('good');
  await reply.focus();
  await page.keyboard.press('ControlOrMeta+Enter');
  await desk.locator('.entry', { hasText: 'Bringing the torch.' }).waitFor();
  assert.equal(await desk.locator('.entry', { hasText: 'Bringing the torch.' }).count(), 1);
  assert.equal(await reply.inputValue(), '');
  assert.equal(await row('AUT-07').locator('.flag').count(), 0);
});

journey('a reply still in flight lands on its own note', async ({ desk, page, pauseFeed, wifi, row }) => {
  await pauseFeed(); await wifi('slow');
  await desk.locator('#reply-text').fill('Late but true.');
  await desk.locator('.reply-box .primary').click();
  await wifi('good');
  await row('LX-33').locator('.note-row-button').click();
  await desk.getByText('Is it a mysterious hook?').waitFor();
  await page.waitForTimeout(2700);
  assert.equal(await desk.getByText('Late but true.').count(), 0);
  await row('AUT-07').locator('.note-row-button').click();
  await desk.locator('.entry', { hasText: 'Late but true.' }).waitFor();
  assert.equal(await desk.locator('.entry', { hasText: 'Late but true.' }).count(), 1);
});

journey('edits survive leaving, failure and retry, and Escape discards them', async ({ desk, page, pauseFeed, wifi, row, active }) => {
  await pauseFeed();
  const title = desk.locator('[name=title]');
  await desk.locator('.edit').click();
  assert.equal((await active()).name, 'title');
  await title.fill('Trap 2 <b>sensor</b>');
  await desk.locator('[name=urgency]').selectOption('curtain');
  await row('LX-33').locator('.note-row-button').click();
  await row('AUT-07').locator('.note-row-button').click();
  assert.equal(await title.inputValue(), 'Trap 2 <b>sensor</b>');
  assert.equal(await desk.locator('[name=urgency]').inputValue(), 'curtain');
  await wifi('out');
  await desk.locator('.note-editor .primary').click();
  await desk.getByText('Your edits are still here').waitFor();
  await wifi('good');
  await desk.locator('.note-editor .primary').click();
  await desk.locator('.note-summary h3').waitFor();
  assert.equal(await desk.locator('.note-summary h3').innerText(), 'Trap 2 <b>sensor</b>');
  assert.equal(await desk.locator('.urgency').innerText(), 'By curtain');
  await desk.locator('.edit').click();
  await title.fill('nope');
  await page.keyboard.press('Escape');
  assert.equal(await desk.locator('.note-summary h3').innerText(), 'Trap 2 <b>sensor</b>');
});

journey('a live update leaves an open editor, a draft and the caret alone', async ({ desk, active }) => {
  await desk.locator('.edit').click();
  await desk.locator('[name=title]').fill('Mine');
  await desk.locator('#reply-text').fill('typing');
  await desk.locator('#reply-text').evaluate(element => element.setSelectionRange(2, 4));
  await desk.getByText('Wren Okafor just updated this note').waitFor({ timeout: 12000 });
  assert.equal(await desk.locator('[name=title]').inputValue(), 'Mine');
  const { id, value, selectionStart, selectionEnd } = await active();
  assert.deepEqual([id, value, selectionStart, selectionEnd], ['reply-text', 'typing', 2, 4]);
  await desk.locator('.entry', { hasText: 'Arm is down' }).waitFor();
});

journey('done, tabs, readiness, search and the keyboard', async ({ desk, page, pauseFeed, row, active }) => {
  await pauseFeed();
  await desk.locator('.resolve').click();
  await desk.getByText('8 to clear before curtain').waitFor();
  assert.equal(await row('AUT-07').count(), 0);
  assert.equal(await desk.locator('.resolve').innerText(), 'Reopen');
  assert.match((await active()).className, /resolve/);
  await page.keyboard.press('/');
  assert.equal((await active()).id, 'queue-search');
  await page.keyboard.type('keith');
  assert.equal(await desk.locator('.note-row').count(), 1);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await desk.getByText('lowered gently').waitFor();
  await desk.locator('#queue-search').fill('zzz');
  await desk.getByText('Nothing here.').waitFor();
  await desk.locator('#queue-search').fill('');
  await desk.locator('.queue-tabs button[value=done]').click();
  assert.equal(await desk.locator('.note-row').count(), 3);
});

journey('on a phone, focus follows from list to note and back', async ({ desk, page, pauseFeed, row, active }) => {
  await pauseFeed();
  await row('LX-33').locator('.note-row-button').click();
  assert.equal((await active()).text, 'The moon rises backwards in cue 112');
  assert.equal(await desk.locator('.queue').isVisible(), false);
  await desk.locator('.back').click();
  assert.match((await active()).text, /moon rises backwards/);
  assert.equal(await desk.locator('.queue').isVisible(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
}, { width: 390 });

journey('the show can fail to load, be retried, and leave nothing behind', async ({ desk, page, wifi }) => {
  const strike = page.locator('[data-strike]');
  await strike.click();
  await page.getByText('No active Views.').waitFor();
  assert.equal(await desk.locator('.stage-host').innerHTML(), '');
  await wifi('out');
  await strike.click();
  await desk.getByText('could not reach the show').waitFor();
  await wifi('good');
  await desk.locator('.desk-loading button').click();
  await desk.locator('.entry').first().waitFor();
});

// The recorded request, one promise at a time. The agent never saw these.
const after = { acts: ['after'] };
journey('several ticked notes go to one person', async session => {
  const { desk, page, pauseFeed, row, watchSaves } = session;
  await pauseFeed(); await watchSaves();
  assert.equal(await row('STG-19').getByRole('checkbox').evaluate(element => getComputedStyle(element).colorScheme), 'light', 'An unticked box must not look filled on the dark page');
  for (const id of ['STG-19', 'WRD-12', 'LX-33']) await session.tick(id);
  assert.deepEqual((await session.ticked()).sort(), ['LX-33', 'STG-19', 'WRD-12']);
  await session.handOver('Priya Raman');
  await page.waitForFunction(() => window.saves.length === 3);
  await desk.locator('.handover').waitFor({ state: 'detached' });
  for (const id of ['STG-19', 'WRD-12', 'LX-33']) assert.match(await row(id).innerText(), /Priya Raman/);
  assert.deepEqual(await session.ticked(), []);
  assert.deepEqual(await page.evaluate(() => window.saves.map(([, changes]) => changes)), Array(3).fill({ assignee: 'Priya Raman' }));
}, after);

journey('the open note, reply, caret and editor do not move during a handover', async session => {
  const { desk, pauseFeed, wifi, active, watchSaves } = session;
  await pauseFeed(); await watchSaves();
  await desk.locator('.edit').click();
  await desk.locator('[name=title]').fill('Half an edit');
  await desk.locator('#reply-text').fill('Half a reply');
  const kept = await Promise.all(['.note', '.note-editor', '[name=title]', '#reply-text', '.entries'].map(selector => desk.locator(selector).elementHandle()));
  await session.tick('AUT-07'); await session.tick('LX-33');
  await wifi('slow');
  await session.handOver('Theo Marsh');
  await desk.locator('#reply-text').focus();
  await desk.locator('#reply-text').evaluate(element => element.setSelectionRange(3, 5));
  await desk.locator('.handover').waitFor({ state: 'detached', timeout: 9000 });
  const { id, value, selectionStart, selectionEnd } = await active();
  assert.deepEqual([id, value, selectionStart, selectionEnd], ['reply-text', 'Half a reply', 3, 5]);
  assert.equal(await desk.locator('[name=title]').inputValue(), 'Half an edit');
  for (const element of kept) assert.ok(await element.evaluate(node => node.isConnected));
  // Finishing the edit must not hand the note back to whoever had it before.
  await wifi('good');
  await desk.locator('.note-editor .primary').click();
  await desk.locator('.note-summary h3', { hasText: 'Half an edit' }).waitFor();
  assert.match(await session.row('AUT-07').innerText(), /Theo Marsh/);
}, after);

journey('when some fail, those stay ticked and only those are tried again', async session => {
  const { desk, page, pauseFeed, row, watchSaves } = session;
  await pauseFeed(); await watchSaves(['WRD-12', 'LX-33']);
  for (const id of ['STG-19', 'WRD-12', 'SND-09', 'LX-33']) await session.tick(id);
  await session.handOver('Priya Raman');
  await desk.locator('.handover [role=alert]').waitFor();
  assert.deepEqual((await session.ticked()).sort(), ['LX-33', 'WRD-12']);
  for (const id of ['STG-19', 'SND-09']) assert.match(await row(id).innerText(), /Priya Raman/);
  await page.evaluate(() => { window.failing.clear(); window.saves = []; });
  await session.handOver();
  await desk.locator('.handover').waitFor({ state: 'detached' });
  assert.deepEqual((await page.evaluate(() => window.saves.map(([id]) => id))).sort(), ['LX-33', 'WRD-12']);
  assert.match(await row('LX-33').innerText(), /Priya Raman/);
}, after);

journey('ticks outlast a search, a tab and a live update', async session => {
  const { desk } = session;
  await session.tick('STG-19'); await session.tick('AUT-07');
  await desk.locator('#queue-search').fill('moon');
  assert.match(await desk.locator('.handover').innerText(), /2 notes ticked/);
  await desk.locator('#queue-search').fill('');
  await desk.locator('.queue-tabs button[value=done]').click();
  await desk.locator('.queue-tabs button[value=open]').click();
  await desk.locator('.entry', { hasText: 'Arm is down' }).waitFor({ timeout: 12000 });
  assert.deepEqual((await session.ticked()).sort(), ['AUT-07', 'STG-19']);
}, after);

journey('a handover works from the keyboard alone', async session => {
  const { desk, page, pauseFeed, row, active } = session;
  await pauseFeed();
  await row('STG-19').getByRole('checkbox').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  assert.equal((await session.ticked()).length, 2);
  await desk.locator('.handover select').focus();
  await page.keyboard.type('Dev');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await desk.locator('.handover').waitFor({ state: 'detached' });
  assert.match(await row('STG-19').innerText(), /Dev Castellanos/);
  assert.notEqual((await active()).className, '', 'Focus must not fall back to the page');
}, after);

journey('striking the set in the middle of a handover is clean', async session => {
  const { desk, page, pauseFeed, wifi } = session;
  await pauseFeed(); await wifi('slow');
  await session.tick('STG-19'); await session.tick('LX-33');
  await session.handOver('Theo Marsh');
  await page.locator('[data-strike]').click();
  await page.getByText('No active Views.').waitFor();
  await page.waitForTimeout(2800);
  assert.equal(await desk.locator('.stage-host').innerHTML(), '');
  await wifi('good');
  await page.locator('[data-strike]').click();
  await desk.locator('.entry').first().waitFor();
  await page.waitForTimeout(500);
  await session.tick('WRD-12');
  await session.handOver('Theo Marsh');
  await desk.locator('.handover').waitFor({ state: 'detached' });
  assert.match(await session.row('WRD-12').innerText(), /Theo Marsh/);
}, after);

journey('a handover fits on a phone', async session => {
  const { desk, page, pauseFeed, row } = session;
  await pauseFeed();
  await session.tick('STG-19'); await session.tick('WRD-12');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await session.handOver('Theo Marsh');
  await desk.locator('.handover').waitFor({ state: 'detached' });
  assert.match(await row('STG-19').innerText(), /Theo Marsh/);
}, { acts: ['after'], width: 390 });

// Regression coverage for the UI binding and keyboard refactor.
journey('arrow keys follow visible rows after filtering and sorting', async ({ desk, page, pauseFeed }) => {
  await pauseFeed();
  await desk.locator('.edit').click();
  await desk.locator('[name=urgency]').selectOption('run');
  await desk.locator('.note-editor .primary').click();
  await desk.locator('.note-summary .urgency', { hasText: 'This week' }).waitFor();
  await desk.locator('#queue-search').fill('stage left');
  const ids = desk.locator('.note-row .dept');
  assert.deepEqual(await ids.allInnerTexts(), ['SND-09', 'PRP-23', 'AUT-07']);
  for (const selector of ['.note-row-button', '.tick input']) {
    const controls = desk.locator(selector);
    if (selector === '.tick input' && !await controls.count()) continue;
    await controls.first().focus();
    for (const [key, index] of [['ArrowUp', 0], ['ArrowDown', 1], ['ArrowDown', 2], ['ArrowDown', 2], ['ArrowUp', 1]]) {
      await page.keyboard.press(key);
      assert.ok(await controls.nth(index).evaluate(el => el === document.activeElement), selector + ' ' + key);
    }
  }
});

journey('handover restores focus to the selected tab when no row is visible', async session => {
  const { desk, page, pauseFeed } = session;
  await pauseFeed();
  await session.tick('STG-19');
  await desk.locator('.queue-tabs button[value=done]').click();
  await desk.locator('#queue-search').fill('nothing-matches');
  await desk.getByText('Nothing here.').waitFor();
  await desk.locator('.handover select').selectOption('Theo Marsh');
  await desk.locator('.handover button').focus();
  await page.keyboard.press('Enter');
  await desk.locator('.handover').waitFor({ state:'detached' });
  assert.ok(await desk.locator('.queue-tabs button[value=done]').evaluate(el => el === document.activeElement));
}, after);

try {
  const queue = journeys.filter(({ name }) => !only || name.includes(only));
  assert.ok(queue.length, 'No journey matches PROMPT_DESK_ONLY');
  await Promise.all(Array.from({ length: Number(process.env.BROWSER_WORKERS) || 2 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const session = await openDesk(next.act, next.width);
      try {
        await next.body(session);
        assert.deepEqual(session.errors, []);
        console.log('PASS', next.name);
      } catch (error) {
        failures.push(next.name);
        console.error('FAIL', next.name, '\n', error.message);
      } finally { await session.context.close(); }
    }
  }));
} finally { await browser.close(); await close(); }
if (failures.length) process.exitCode = 1;
