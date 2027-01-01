// Focused renderer migration checks against the built site on an ephemeral port.
// Run npm run build first. One isolated headless browser per suite.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { newPageWithStubbedContext7 } from './stub-context7-widget.mjs';
import { builtSite } from './built-site.mjs';
import AdmZip from 'adm-zip';
import { recipes, recipeRuntime } from '../../site/assets/playground-recipes.js';
import { projectArchive, projectPen } from '../../tools/demo-project.js';
import { starter } from '../../site/assets/playground-runtime.js';

const { base, close } = await builtSite();
const vendor = await readFile('site/vendor/demos.js', 'utf8');
const license = await readFile('site/vendor/DEMOS-LICENSE.txt', 'utf8');
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await newPageWithStubbedContext7(browser, { viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await mkdir('output/playwright', { recursive: true });
  if (process.env.HTML_DEMOS_SECTION !== 'exports') {
    await page.goto(base);
    await page.waitForFunction(() => window.MarionetteHero?.inspect().ready);
    assert.equal(await page.locator('h1').first().innerText(), 'The frontend framework for coding agents');
    await page.locator('[data-feature="panel"]').click();
    const controls = await page.locator('.hero-panel-navigation').elementHandle();
    await page.getByRole('button', { name: 'Next panel', exact: true }).click();
    assert.equal(await page.locator('.hero-panel-detail h2').innerText(), 'A new answer. The same place.');
    assert.equal(await controls.evaluate(el => el === document.querySelector('.hero-panel-navigation')), true);
    assert.equal(await page.locator('[data-story], .structure-map').count(), 0);
    await page.goto(base + '/#lifecycle');
    await page.waitForURL('**/why/#lifecycle');
    await page.locator('.lifecycle-live').waitFor();
    assert.equal(await page.locator('.motion-toggle').isVisible(), true);
    assert.equal(await page.locator('.sequence-play').isDisabled(), true, 'Reduced motion disables automatic playback');
    assert.equal(await page.locator('#phase-description').getAttribute('aria-live'), 'polite');
    assert.equal(await page.locator('[data-phase="0"][type="button"]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-phase="1"][type="button"]').click();
    assert.match(await page.locator('#lifecycle-events').innerText(), /NotesView: destroy.*TasksView: attach/);
    await page.locator('[data-phase="2"][type="button"]').click();
    assert.equal(await page.locator('.lifecycle-slot').locator('.diagram-view').count(), 0);
    assert.equal(await page.locator('[data-phase="2"][type="button"]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-phase="0"][type="button"]').click();
    assert.match(await page.locator('#lifecycle-events').innerText(), /NotesView: attach/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[data-phase="1"][type="button"]').click();
    assert.equal(await page.locator('#lifecycle').evaluate(el => {
      const scene = el.querySelector('.ownership-scene').getBoundingClientRect();
      const card = el.querySelector('.diagram-view').getBoundingClientRect();
      const receipt = el.querySelector('.exit-receipt').getBoundingClientRect();
      const status = el.querySelector('.story-status').getBoundingClientRect();
      return card.bottom < receipt.top && receipt.bottom <= scene.bottom &&
        scene.bottom < status.top && document.body.scrollWidth <= innerWidth;
    }), true, 'The narrow lifecycle stage and status stay separate and readable');
    await page.setViewportSize({ width: 1440, height: 1000 });
    console.log('PASS homepage retained controls and Why real lifecycle replacement, legacy anchor, reduced motion and announcements');

    await page.goto(base + '/demos/#list-detail');
    const api = (method, input) => page.evaluate(({ method, input }) => window.MarionetteExamples[method](input), { method, input });
    const frame = () => page.frameLocator('.example-preview iframe');
    const literal = '<img src=x onerror="window.injected=true"> & "\'';
    await frame().locator('#new-todo').fill(literal);
    await frame().locator('#new-todo').press('Enter');
    const row = frame().locator('.todo-item').last();
    const label = row.locator('.todo-title');
    const edit = row.locator('.edit');
    assert.equal(await label.textContent(), literal);
    assert.equal(await row.locator('img').count(), 0);
    await label.press('Enter');
    const originalEdit = await edit.elementHandle();
    for (let attempt = 0; attempt < 3; attempt++) {
      assert.equal(await edit.inputValue(), literal);
      await edit.fill('A cancelled draft ' + attempt);
      await edit.press('Escape');
      assert.equal(await label.textContent(), literal);
      await label.press('Enter');
      assert.equal(await originalEdit.evaluate(el => el === document.activeElement), true);
    }
    await edit.fill('Saved title');
    await edit.press('Enter');
    assert.equal(await label.textContent(), 'Saved title');
    const seedRow = await frame().locator('.todo-item').first().elementHandle();
    const checkbox = row.locator('.toggle');
    const originalCheckbox = await checkbox.elementHandle();
    await checkbox.press('Space');
    assert.equal(await checkbox.isChecked(), true);
    assert.equal(await originalCheckbox.evaluate(el => el === document.activeElement), true);
    // Sample in the click's own task, before the browser can deliver hashchange.
    const active = await frame().locator('[data-filter="active"]').evaluate(link => {
      link.click();
      return {
        hash: location.hash,
        current: link.getAttribute('aria-current'),
        titles: Array.from(document.querySelectorAll('.todo-title'), title => title.textContent),
      };
    });
    assert.deepEqual(active, { hash: '#/active', current: 'page', titles: ['Finish one small thing'] });
    // External hash changes still go through the same handler.
    await frame().locator('body').evaluate(() => { location.hash = '#/completed'; });
    await frame().locator('[data-filter="completed"][aria-current="page"]').waitFor();
    assert.equal(await frame().locator('.todo-item').count(), 1);
    const excerpt = frame().locator('.source-link').first();
    const inputFocused = () => frame().locator('#new-todo').evaluate(el => el === document.activeElement);
    await frame().locator('#clear-completed').click();
    assert.equal(await excerpt.getAttribute('data-symbol'), 'Todos.onClickClearCompleted');
    assert.equal(await inputFocused(), true, 'Todos.onClickClearCompleted returns focus');
    assert.equal(await frame().locator('.todo-item').count(), 0);
    // The seed row is filtered out, not destroyed. Exercise the draft shortcut in that state.
    const notesToggle = frame().locator('.notes-experiment > summary');
    await notesToggle.click();
    await frame().locator('#draft').press('Enter');
    assert.equal(await frame().locator('.proof li').first().getAttribute('data-result'), 'pass');
    await frame().locator('#draft').press('Enter');
    await notesToggle.click();
    await frame().locator('[data-filter="all"]').click();
    assert.equal(await frame().locator('[data-filter="all"]').getAttribute('aria-current'), 'page');
    assert.equal(await seedRow.evaluate(el => el === document.querySelector('.todo-item')), true);
    const input = frame().locator('#new-todo');
    await input.fill('Delete with an empty title');
    await input.press('Enter');
    await label.press('Enter');
    await edit.fill(' ');
    await edit.press('Enter');
    assert.equal(await excerpt.getAttribute('data-symbol'), 'TodoList.onSubmitEmptyTitle');
    assert.equal(await inputFocused(), true, 'TodoList.onSubmitEmptyTitle returns focus');
    await input.fill('Delete with the button');
    await input.press('Enter');
    await row.hover();
    await row.locator('.delete-todo').press('Enter');
    assert.equal(await excerpt.getAttribute('data-symbol'), 'TodoList.onClickRemove');
    assert.equal(await inputFocused(), true, 'TodoList.onClickRemove returns focus');
    await frame().locator('.notes-experiment > summary').click();
    const notes = frame().locator('#draft');
    await notes.fill('My <unfinished> plan');
    await frame().locator('#change-list').click();
    assert.notEqual((await api('inspect')).preview.recipe.checks.find(check => check.id === 'focus-preserved')?.observed, false);
    await notes.focus();
    await notes.evaluate(el => el.setSelectionRange(3, 9));
    await notes.press('Enter');
    assert.deepEqual(await notes.evaluate(el => [el.value, el.selectionStart, el.selectionEnd, el === document.activeElement]), ['My <unfinished> plan', 3, 9, true]);
    const todoChecks = (await api('inspect')).preview.recipe.checks;
    for (const { id } of recipes.find(recipe => recipe.id === 'list-detail').checks) {
      assert.equal(todoChecks.find(check => check.id === id)?.observed, true, id);
    }
    // The inspector records what has been tried in this lesson, not the last interaction.
    await frame().locator('#change-list').click();
    assert.equal((await api('inspect')).preview.recipe.checks.find(check => check.id === 'focus-preserved')?.observed, true);
    assert.ok(await frame().locator('.source-excerpt .syntax-name').count());
    assert.match(await frame().locator('.source-lines code').first().textContent(), /changeNeighbor/);
    await page.locator('.example-preview').screenshot({ path: 'output/playwright/html-todos-desktop.png' });
    console.log('PASS TodoMVC: literal text, repeated Escape, retained controls, filters, removal, notes selection and highlighted excerpts');

    await api('select', { id: 'owned-widget' });
    const pause = frame().locator('.pause-radio');
    const slider = frame().locator('.tuner input');
    const originalPause = await pause.elementHandle();
    const originalSlider = await slider.elementHandle();
    await slider.focus();
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(), '5');
    await pause.focus();
    for (const key of ['Space', 'Enter', 'Space', 'Enter']) await pause.press(key);
    assert.equal(await originalPause.evaluate(el => el === document.activeElement && el === document.querySelector('.pause-radio')), true);
    assert.equal(await originalSlider.evaluate(el => el === document.querySelector('.tuner input')), true);
    assert.equal(await slider.inputValue(), '5');
    for (let attempt = 0; attempt < 2; attempt++) {
      await frame().locator('#replace-widget').click();
      await frame().locator('#broadcast-radio').click();
    }
    await frame().locator('#destroy-owner').click();
    const radioChecks = (await api('inspect')).preview.recipe.checks;
    for (const { id } of recipes.find(recipe => recipe.id === 'owned-widget').checks) {
      assert.equal(radioChecks.find(check => check.id === id)?.observed, true, id);
    }
    console.log('PASS Radio: tuner identity and keyboard focus, repeated swaps, broadcast isolation and cleanup');

    await api('select', { id: 'mission-control' });
    await frame().locator('.station-more > summary').click();
    await frame().locator('#open-station').click();
    assert.equal(await frame().locator('.flight-deck').count(), 0);
    await frame().locator('#close-station').click();
    await frame().locator('#open-station').click();
    await frame().locator('#fail-preparation').click();
    await frame().locator('.station-status').filter({ hasText: 'FAILED.' }).waitFor();
    assert.equal(await frame().locator('.flight-deck').count(), 0);
    const openStation = frame().locator('#open-station');
    await openStation.focus();
    const startButton = await openStation.elementHandle();
    for (let step = 0; step < 4; step++) {
      await page.keyboard.press('Enter');
      if (step < 3) assert.equal(await startButton.evaluate(el => el.isConnected && el === document.activeElement), true);
    }
    await frame().locator('.flight-deck').waitFor({ state: 'attached' });
    assert.ok(await frame().locator('.flight-chapter').evaluate(button => button === document.activeElement),
      'Opening the hangar moves keyboard focus to the newly available chapter');
    for (const selector of ['.flight-chapter', '.readiness-chapter', '.flight-chapter']) {
      const chapter = frame().locator(selector);
      const button = await chapter.elementHandle();
      await chapter.press('Enter');
      assert.equal(await button.evaluate(el => el === document.activeElement && el.getAttribute('aria-pressed') === 'true'), true);
    }
    await frame().locator('.flight-deck').waitFor();
    await frame().locator('#guided-flight').click();
    await frame().locator('.beam-feedback').filter({ hasText: 'Paused at 50%' }).waitFor();
    await frame().locator('#cancel-flight').click();
    assert.equal(await frame().locator('.flight-slot .rocket').count(), 0);
    await frame().locator('#launch-worker').click();
    await frame().locator('.flight-slot .result').filter({ hasText: 'Delivered!' }).waitFor();
    const proof = (await api('inspect')).preview.recipe.checks;
    for (const id of ['no-stale-commit', 'old-work-aborted', 'fresh-start-true', 'replacement-completed']) {
      assert.equal(proof.find(check => check.id === id)?.observed, true, id);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await frame().locator('body').evaluate(el => el.scrollWidth <= el.clientWidth), true);
    await page.locator('.example-preview').screenshot({ path: 'output/playwright/html-mission-mobile.png' });
    console.log('PASS Cheese Patrol: cancel/fail/retry readiness, cancelled flight and one successful delivery, narrow layout');

  }
  // Execute actual ZIP modules and generated CodePen panels, including source excerpts.
  const literal = '<img src=x onerror="window.injected=true"> & "\'';
  const exportPage = await newPageWithStubbedContext7(browser);
  exportPage.on('pageerror', error => errors.push(error.message));
  for (const recipe of recipes) {
    const files = { ...recipe.sourceFiles };
    if (recipe.id === 'list-detail') files['app.js'] = files['app.js'].replace('return this.collection.add({', '// <img src=x onerror="window.injected=true">\n    return this.collection.add({');
    const input = { title: recipe.title, css: recipe.css, files };
    const zip = new AdmZip(Buffer.from(await projectArchive(input, vendor, license, recipeRuntime).arrayBuffer()));
    for (const target of ['ZIP', 'CodePen']) {
      await exportPage.goto('about:blank');
      if (target === 'ZIP') {
        const prefix = base + '/__html-demo-export/';
        await exportPage.route(prefix + '**', route => {
          const name = route.request().url().slice(prefix.length);
          const entry = zip.getEntry(name);
          if (!entry) return route.fulfill({ status: 404, body: 'Missing export file' });
          return route.fulfill({ contentType: name.endsWith('.js') ? 'text/javascript' : name.endsWith('.css') ? 'text/css' : 'text/html', body: entry.getData() });
        });
        await exportPage.goto(prefix + 'index.html');
      } else {
        const pen = projectPen(input, vendor, license, recipeRuntime);
        await exportPage.setContent(pen.html);
        await exportPage.addStyleTag({ content: pen.css });
        await exportPage.addScriptTag({ type: 'module', content: pen.js });
      }
      try {
        // TodoMVC intentionally hides the teaching hero in its own stylesheet.
        await exportPage.locator('.lesson h1').waitFor({ state: 'attached' });
        assert.equal(await exportPage.locator('.lesson h1').textContent(), recipe.title);
      } catch (error) {
        console.error(target, recipe.id, errors, await exportPage.locator('body').innerText());
        throw error;
      }
      if (recipe.id === 'list-detail') {
        await exportPage.locator('#new-todo').fill(literal);
        await exportPage.locator('#new-todo').press('Enter');
        assert.equal(await exportPage.locator('.todo-title').last().textContent(), literal);
        assert.match(await exportPage.locator('.source-lines code').first().textContent(), /<img src=x onerror=/);
        assert.ok(await exportPage.locator('.source-lines .syntax-comment').count());
        assert.equal(await exportPage.locator('.source-lines img, .todo-item img').count(), 0);
      } else if (recipe.id === 'owned-widget') {
        if (target === 'ZIP') {
          const settings = await exportPage.evaluate(async () => {
            const { region } = await import(new URL('./main.js', document.baseURI).href);
            const slot = region.currentView.getRegion('widget');
            const radio = slot.currentView;
            radio.getState().set({ frequency: 5, playing: false });
            const old = radio.widget;
            slot.detachView();
            document.dispatchEvent(new Event('broadcast:radio'));
            slot.show(radio);
            const reattached = radio.widget;
            radio.render();
            document.dispatchEvent(new Event('broadcast:radio'));
            return {
              sameView: slot.currentView === radio,
              freshWidget: radio.widget !== reattached,
              oldDeliveries: old.getState().deliveries,
              disposals: old.getState().disposals,
              frequency: radio.widget.getState().frequency,
              playing: radio.widget.getState().playing,
              deliveries: radio.widget.getState().deliveries,
            };
          });
          assert.deepEqual(settings, { sameView: true, freshWidget: true, oldDeliveries: 0, disposals: 1, frequency: 5, playing: false, deliveries: 1 });
        }
        await exportPage.locator('#replace-widget').click();
        await exportPage.locator('#broadcast-radio').click();
        assert.equal(await exportPage.locator('.retired-radio .equalizer i').count(), 9);
      } else {
        for (let step = 0; step < 4; step++) await exportPage.locator('#open-station').click();
        await exportPage.locator('.flight-chapter').click();
        assert.equal(await exportPage.locator('#guided-flight').isVisible(), true);
      }
      await exportPage.unrouteAll();
      console.log(`PASS ${recipe.id} ${target}: configured adapters, real modules, rendered interaction`);
    }
  }
  await exportPage.close();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + '/#playground');
  await page.waitForFunction(() => window.MarionettePlayground);
  await page.evaluate(() => window.MarionettePlayground.open());
  const checks = await readFile('test/browser/workshop-checks.js', 'utf8');
  const hostileId = 'x" autofocus onfocus="window.injected=true';
  const fixture = starter.code + '\n' + checks + `
const record = region.currentView.collection.at(0);
record.set('id', ${JSON.stringify(hostileId)});
const button = region.currentView.getChildView('list').children.findByModel(record).el.querySelector('button');
if (button.id !== 'victory-' + ${JSON.stringify(hostileId)} || button.hasAttribute('onfocus') || button.hasAttribute('autofocus')) throw new Error('Attribute interpolation escaped its boundary');
record.set('id', 'first');
const board = region.currentView;
board.collection.reset([{ id: 'reset', title: 'Imported', completed: true }]);
if (!/1\\s+small victory/.test(board.getChildView('summary').el.textContent)) throw new Error('Stale summary after reset');
region.show(new board.constructor());`;
  await page.evaluate(app => window.MarionettePlayground.run(app), { ...starter, code: fixture });
  await page.frameLocator('.workshop-preview iframe').locator('body').evaluate(() => window.dispatchEvent(new Event('run-workshop-checks')));
  const personal = await page.evaluate(() => window.MarionettePlayground.inspect());
  assert.deepEqual(personal.preview.errors, []);
  assert.equal(personal.preview.recipe.checks.length, 18);
  assert.ok(personal.preview.recipe.checks.every(check => check.observed));
  assert.deepEqual(errors, []);
  console.log('PASS Backstage: 18 ownership checks plus hostile attribute interpolation, no page errors');
} finally {
  await browser?.close();
  await close();
}
