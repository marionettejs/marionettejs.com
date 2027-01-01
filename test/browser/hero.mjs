// Focused homepage Application check against the built site on an ephemeral port.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { newPageWithStubbedContext7, stubContext7Widget } from './stub-context7-widget.mjs';
import { builtSite } from './built-site.mjs';
const { base, close } = await builtSite();
let browser;
try {
  // Exercise native new-tab actions in full Chromium. Headless shell has a
  // modifier/middle-click regression: microsoft/playwright#42142.
  browser = await chromium.launch({ channel: 'chromium', headless: true });
  await mkdir('output/playwright', { recursive: true });
  const page = await newPageWithStubbedContext7(browser, { viewport: { width: 1440, height: 1080 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.heroRevealOrder = [];
    new MutationObserver(() => {
      for (const [name, selector] of [['code', '.hero-code-panel:not([hidden]) [data-active="true"]'], ['heading', '.hero-heading h1'], ['ready', '.hero-answer-view-slot .hero-answer']]) {
        if (!window.heroRevealOrder.some(item => item.name === name) && document.querySelector(selector)) window.heroRevealOrder.push({ name, time: performance.now() });
      }
    }).observe(document, { subtree: true, childList: true, attributes: true });
  });
  const inspect = () => page.evaluate(() => window.MarionetteHero.inspect());
  const ready = () => page.waitForFunction(() => window.MarionetteHero?.inspect().ready);
  const feature = id => page.locator(`[data-feature="${id}"]`);
  const tab = name => page.getByRole('tab', { name: name + '.js', exact: true });
  const source = () => page.locator('.hero-code-panel:not([hidden]) .hero-code-source');
  const geometry = () => page.locator('.interactive-hero').evaluate(el => {
    const stage = document.querySelector('.hero-interaction-stage').getBoundingClientRect();
    const slot = document.querySelector('.hero-answer-slot').getBoundingClientRect();
    return { height: el.getBoundingClientRect().height, next: document.querySelector('.agent-invitation').getBoundingClientRect().top + scrollY,
      stage: { x:stage.left, y:stage.top+scrollY, width:stage.width, height:stage.height }, slot: { x:slot.left, y:slot.top+scrollY, width:slot.width,height:slot.height } };
  });
  async function stable(expected, label) {
    const actual = await geometry();
    for (const part of ['stage','slot']) for (const axis of ['x','y','width','height']) assert.ok(Math.abs(actual[part][axis] - expected[part][axis]) < 1, `${label}: ${part} ${axis} stays exact (${expected[part][axis]} → ${actual[part][axis]})`);
    assert.ok(Math.abs(actual.height - expected.height) < 2 && Math.abs(actual.next - expected.next) < 2,
      `${label} stays stable: ${JSON.stringify({ expected, actual })}`);
  }
  let releaseAnswers;
  const pending = new Promise(resolve => { releaseAnswers = resolve; });
  await page.route('**/hero-answers.json', async route => {
    await pending;
    await route.continue();
  }, { times: 1 });
  await page.goto(base);
  await page.locator('.hero-heading h1').waitFor();
  const loadingGeometry = await geometry();
  async function usableHeader(page, loading) {
    for (const selector of ['.hero-heading h1', '.night-intro code', '.copy-skill', '.hero-explore', '.hero-equip']) {
      assert.ok(await page.locator(selector).isVisible(), selector);
    }
    if (loading) {
      const loader = page.locator('.hero-loading-slot .hero-loader');
      await loader.waitFor();
      assert.equal(await page.locator('.hero-interaction-stage').isVisible(), false);
      assert.ok(await loader.evaluate(el => el.getBoundingClientRect().top >=
        document.querySelector('.hero-actions-slot').getBoundingClientRect().bottom));
    }
  }
  assert.equal((await inspect()).ready, false);
  await usableHeader(page, true);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('.copy-skill').press('Enter');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'npx marionette@latest skill');
  await page.screenshot({ path: 'output/playwright/hero-loading-desktop.png' });
  releaseAnswers();
  await ready();
  await stable(loadingGeometry, 'Startup loader → ready');
  const response = await page.request.get(new URL('/docs/manifest.json', base).href);
  assert.ok(response.ok());
  const { packageVersion } = await response.json();
  const releaseMinor = packageVersion.split('.').slice(0, 2).join('.');
  assert.equal((await page.locator('[data-home-hero] .night-copy .eyebrow').innerText()).replace(/\s+/g, ' ').trim(),
    `MARIONETTE ${releaseMinor} THIS HEADER IS AN APP`);
  const order = await page.evaluate(() => window.heroRevealOrder);
  assert.deepEqual(order.map(item => item.name), ['code', 'heading', 'ready']);
  assert.ok(order[1].time - order[0].time < 700, 'First reveal is quick');
  assert.ok(await page.locator('.hero-interaction-stage').isVisible());
  assert.equal(await page.locator('.hero-heading h1').evaluate(el => getComputedStyle(el).clipPath), 'none');
  assert.equal(await page.locator('.hero-heading h1').innerText(), 'The frontend framework for coding agents');
  assert.equal(await page.locator('.night-intro code').innerText(), 'npx marionette@latest skill');
  // The code trace advances independently of network readiness.
  await page.waitForFunction(() => window.MarionetteHero.inspect().stage === 'onStart');
  // The connector is checked visually and geometrically below the complete hero.
  assert.match(await source().textContent(), /onBeforeStart\(\)/);
  assert.doesNotMatch(await source().textContent(), /simplified Marionette sketch/);
  assert.doesNotMatch(await source().textContent(), /dataset|revealHeading/);
  assert.match(await source().textContent(), /prepareStart\(_options, \{ signal \}\)/);
  await page.locator('.motion-toggle:visible').waitFor();
  assert.equal(await page.locator('[data-story], .structure-map').count(), 0);
  const sharedAmbient = () => page.evaluate(() => {
    const style = selector => {
      const ambient = document.querySelector(selector + ' .hero-ambient');
      const light = ambient.querySelector('.hero-ambient-light');
      const texture = ambient.querySelector('.hero-ambient-texture');
      const lightStyle = getComputedStyle(light);
      const glowStyle = getComputedStyle(light, '::after');
      const textureStyle = getComputedStyle(texture);
      const bounds = texture.getBoundingClientRect();
      return {
        light: lightStyle.backgroundImage,
        glow: glowStyle.backgroundImage,
        mask: glowStyle.maskImage,
        scale: glowStyle.maskSize,
        texture: textureStyle.maskImage,
        texturePosition: textureStyle.maskPosition,
        textureOpacity: textureStyle.opacity,
        position: lightStyle.position,
        fade: getComputedStyle(ambient).maskImage,
        bounds: [bounds.x, bounds.y, bounds.width, bounds.height],
        xy: [lightStyle.getPropertyValue('--hero-light-x').trim(), lightStyle.getPropertyValue('--hero-light-y').trim()],
        red: lightStyle.getPropertyValue('--hero-red-glow').trim(),
      };
    };
    return { hero: style('[data-home-hero]'), closing: style('.night-closing') };
  });
  const initialAmbient = await sharedAmbient();
  assert.deepEqual(initialAmbient.closing, initialAmbient.hero, 'Hero and closing section share one visual field');
  assert.equal(initialAmbient.hero.position, 'fixed');
  const mark = page.locator('.hero-live-code .rig-control img');
  const markBefore = await mark.evaluate(el => getComputedStyle(el).transform);
  await page.locator('.hero-live-code').hover({ position: { x: 30, y: 30 } });
  await page.waitForTimeout(120);
  assert.notEqual(await mark.evaluate(el => getComputedStyle(el).transform), markBefore, 'The suspension mark responds to the pointer');
  await page.mouse.move(0, 0);
  const initial = await inspect();
  const originalReplay = await page.locator('.hero-replay').elementHandle();
  await page.waitForFunction(() => window.MarionetteHero.inspect().stage === 'onStart');
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'output/playwright/hero-interactive-desktop.png' });
  await page.locator('.agent-invitation').evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY - 550));
  await page.screenshot({ path: 'output/playwright/hero-transition-desktop.png' });
  const scrolledAmbient = await sharedAmbient();
  assert.deepEqual(scrolledAmbient.closing, scrolledAmbient.hero, 'Both sections share the same glow position while scrolling');
  assert.deepEqual(scrolledAmbient.hero.bounds, initialAmbient.hero.bounds, 'Marks stay fixed to the viewport');
  assert.equal(scrolledAmbient.hero.texturePosition, initialAmbient.hero.texturePosition);
  const clearance = await page.locator('.hero-live-code').evaluate(el => {
    const caption = el.getBoundingClientRect();
    const next = document.querySelector('.agent-invitation').getBoundingClientRect();
    return next.top - caption.bottom;
  });
  assert.ok(clearance >= 32, 'The sticky editor retains lower clearance from the next section');
  assert.equal(await page.locator('#demos .hero-ambient').count(), 0);
  const closingDrift = [];
  for (const fraction of [.4, 0]) {
    await page.evaluate(async fraction => {
      const closing = document.querySelector('.night-closing').getBoundingClientRect();
      scrollTo({ top: closing.top + scrollY - innerHeight * fraction, behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, fraction);
    const field = await sharedAmbient();
    assert.deepEqual(field.closing, field.hero, 'The ambient field remains shared during closing drift');
    assert.deepEqual(field.hero.bounds, initialAmbient.hero.bounds, 'Texture stays fixed in the viewport');
    const section = await page.locator('.night-closing').evaluate(el => {
      const box = el.getBoundingClientRect();
      return { top: box.top, height: box.height, viewport: innerHeight };
    });
    const centerY = parseFloat(field.closing.xy[1]) * section.viewport / 100;
    closingDrift.push({
      x: parseFloat(field.closing.xy[0]),
      localY: (centerY - section.top) / section.height,
    });
    assert.ok(centerY >= Math.max(0, section.top) && centerY <= Math.min(section.viewport, section.top + section.height));
  }
  assert.ok(closingDrift[1].x - closingDrift[0].x > 18, 'Red cloud drifts horizontally while marks remain fixed');
  assert.ok(closingDrift[1].localY - closingDrift[0].localY > .2, 'Red cloud drifts vertically relative to the section');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));

  await feature('panel').click();
  await page.waitForFunction(() => window.MarionetteHero.inspect().stage === 'region');
  const panelBefore = await inspect();
  const answerBefore = await page.locator('.hero-answer').textContent();
  const aria = await page.locator('.hero-code-tabs [role="tab"]').evaluateAll(tabs => tabs.map(tab => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    return panel?.getAttribute('role') === 'tabpanel' && panel.getAttribute('aria-labelledby') === tab.id;
  }));
  assert.equal(aria.length, 5); assert.ok(aria.every(Boolean));
  await feature('panel').click();
  await tab('Application').click();
  const pinned = await source().textContent();
  await page.waitForTimeout(800);
  assert.equal((await inspect()).codeTab, 'application'); assert.equal((await inspect()).following, false);
  assert.equal(await source().textContent(), pinned);
  assert.match(pinned, /prepareStart/);
  await tab('View').click(); assert.match(await source().textContent(), /heading.getState/);
  await tab('View').press('End'); assert.equal(await tab('Startup').getAttribute('aria-selected'), 'true');
  await tab('Startup').press('ArrowRight'); assert.equal(await tab('Application').getAttribute('aria-selected'), 'true');
  await tab('Application').press('ArrowRight'); assert.equal(await tab('View').getAttribute('aria-selected'), 'true');
  await tab('View').press('Home'); assert.equal(await tab('Application').evaluate(el => el === document.activeElement), true);
  assert.equal(await page.locator('.hero-code-tabs [tabindex="0"]').count(), 1);
  assert.equal(await page.getByRole('tabpanel').count(), 1);
  const unchanged = await inspect();
  assert.equal(unchanged.shell, panelBefore.shell); assert.equal(unchanged.actions, panelBefore.actions);
  // Only the intentional app interaction replaced the answer, tab clicks did not.
  assert.notEqual(unchanged.answer, panelBefore.answer); assert.notEqual(await page.locator('.hero-answer').textContent(), answerBefore);
  const sameAnswer = unchanged.answer;
  await tab('List').click(); assert.equal((await inspect()).answer, sameAnswer);
  await feature('panel').click(); assert.equal((await inspect()).codeTab, 'events');
  assert.equal((await inspect()).following, true, 'A new app action retakes code control');
  await tab('View').click();
  await page.locator('.hero-follow').click(); assert.equal((await inspect()).following, true);
  console.log('PASS code tabs: editor file tabs, ARIA links, keyboard, retained sketches, manual pin and explicit follow');

  const baseline = await geometry();
  await feature('list').click();
  const originalRow = await page.locator('.hero-sample-row').first().elementHandle();
  await page.locator('.hero-add-row').press('Enter');
  assert.equal(await page.locator('.hero-sample-row').count(), 3);
  assert.equal(await page.locator('.hero-add-row').isVisible(), false, 'Add hides at the three-row cap');
  assert.equal((await inspect()).list.count, 3);
  assert.ok((await inspect()).list.models.every(model => model.realModel));
  await stable(baseline, 'Three data rows');
  assert.equal(await page.locator('.hero-sample-rows').evaluate(el => el.clientHeight), 170);
  const listState = await inspect();
  const beforeCancelTime = await page.evaluate(() => performance.timeOrigin);
  let documents = 0;
  const countDocuments = request => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++; };
  page.on('request', countDocuments);
  await feature('idea').click();
  await page.locator('.hero-cancel-idea').waitFor();
  assert.equal(await page.locator('.hero-cancel-idea').getAttribute('type'), 'button');
  await stable(baseline, 'Idea preloader');
  const loaderHeight = await page.locator('.hero-idea-loading-slot .hero-loader').evaluate(el => el.getBoundingClientRect().height);
  assert.equal(loaderHeight, await page.locator('.hero-answer').evaluate(el => el.getBoundingClientRect().height), 'Loader exactly matches the reserved content panel');
  assert.notEqual(await page.locator('.hero-word-window>span').first().evaluate(el => getComputedStyle(el).animationName), 'none');
  await page.screenshot({ path: 'output/playwright/hero-sentence-loader-desktop.png' });
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.hero-cancel-idea').isVisible(), true, 'Loader remains readable');
  await page.locator('.hero-cancel-idea').press('Enter');
  assert.equal((await inspect()).application, listState.application);
  assert.equal((await inspect()).shell, listState.shell);
  assert.equal((await inspect()).answer, listState.answer, 'Cancel retains the prior View');
  assert.equal((await inspect()).selection, 'list');
  assert.ok((await inspect()).ideaApplication, 'The idea wait has its own actual Application');
  assert.equal((await inspect()).ideaRunning, false, 'Cancel stops only the idea Application');
  assert.equal(await page.locator('.hero-sample-row').count(), 3);
  assert.equal(await originalRow.evaluate(el => el === document.querySelector('.hero-sample-row')), true);
  await page.waitForTimeout(1800);
  assert.equal((await inspect()).answer, listState.answer, 'Canceled work cannot replace the prior panel');
  assert.equal(await page.evaluate(() => performance.timeOrigin), beforeCancelTime);
  assert.equal(documents, 0, 'Cancel makes no document request or reload');
  page.off('request', countDocuments);
  await stable(baseline, 'Canceled list');
  await page.locator('.hero-remove-row').last().press('Enter');
  assert.equal(await page.locator('.hero-add-row').evaluate(el => el === document.activeElement), true);
  await feature('idea').press('Enter');
  await page.locator('.hero-cancel-idea').waitFor();
  await feature('panel').click();
  assert.match(await page.locator('.hero-answer h2').textContent(), /panel changes|new answer/);
  await page.waitForTimeout(1800);
  assert.equal((await inspect()).selection, 'panel', 'Changing direction is immediate and cancels stale work');
  await feature('idea').click();
  await page.locator('.hero-another-idea').waitFor();
  await stable(baseline, 'Loaded idea');
  assert.equal(await page.locator('.hero-answer').evaluate(el => el.getBoundingClientRect().height), loaderHeight);
  const firstIdea = await page.locator('.hero-answer h2').textContent();
  await page.locator('.hero-another-idea').press('Enter');
  await page.locator('.hero-cancel-idea').waitFor();
  await page.locator('.hero-another-idea').waitFor();
  assert.notEqual(await page.locator('.hero-answer h2').textContent(), firstIdea);
  assert.match(await page.locator('.hero-answer h2').textContent(), /^A (curious|sleepy|dramatic|delighted|suspicious) /);
  assert.equal(await page.locator('.hero-another-idea').evaluate(el => el === document.activeElement), true);
  await tab('Events').click();
  assert.match(await source().textContent(), /onAnotherSentence\(\).*sentences.restart\(\)/s);
  await page.locator('.hero-follow').click();
  assert.equal(await source().evaluate(el => getComputedStyle(el).whiteSpace), 'pre');
  console.log('PASS state and loading: readable wait, stable height, preserved rows/identity on Cancel, no reload or stale result, responsive panel switches');

  await tab('View').click();
  await page.locator('.hero-replay').press('Enter');
  await usableHeader(page, true);
  await page.screenshot({ path: 'output/playwright/hero-replay.png' });
  await ready();
  assert.equal((await inspect()).shell, initial.shell);
  assert.equal((await inspect()).following, true);
  assert.equal(await originalReplay.evaluate(el => el === document.activeElement && el === document.querySelector('.hero-replay')), true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.hero-replay').press('Enter'); await ready();
  assert.equal((await inspect()).queued, 0);
  assert.equal(await page.locator('.hero-heading-text').evaluate(el => getComputedStyle(el).animationName), 'none');
  await page.waitForFunction(() => document.documentElement.classList.contains('motion-off'));
  const reducedAmbient = await sharedAmbient();
  assert.deepEqual(reducedAmbient.closing, reducedAmbient.hero);
  assert.deepEqual(reducedAmbient.hero.xy, ['32%', '68%']);
  assert.equal(reducedAmbient.hero.red, '#9e49431c');
  console.log('PASS replay and reduced motion: real app restart, retained keyboard control and immediate content');

  for (const width of [980, 792, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => scrollTo(0, 0));
    if (width <= 420) await page.waitForFunction(() => !document.querySelector('.hero-live-code').open);
    const size = await geometry();
    await feature('panel').click(); await stable(size, `${width}px panel`);
    await feature('list').click();
    await page.locator('.hero-add-row').click();
    assert.equal(await page.locator('.hero-sample-row').count(), 3);
    assert.equal(await page.locator('.hero-add-row').isVisible(), false);
    await stable(size, `${width}px data list`);
    await page.locator('.hero-remove-row').last().click();
    assert.equal(await page.locator('.hero-add-row').isVisible(), true);
    assert.equal(await page.locator('.hero-sample-rows').evaluate(el => el.clientHeight), 170);
    const alignment = await page.locator('.hero-list-answer').evaluate(el => {
      const row = el.querySelector('.hero-sample-row').getBoundingClientRect();
      const add = el.querySelector('.hero-add-row').getBoundingClientRect();
      const card = el.getBoundingClientRect();
      return Math.abs(row.left - add.left) < 1 && row.right <= card.right + 1 && row.right <= innerWidth;
    });
    assert.ok(alignment, `${width}px cards/Add align and fit`);
    assert.equal(await page.locator('body').evaluate(el => el.scrollWidth <= el.clientWidth), true);
    const textFits = await page.locator('.hero-heading h1,.night-intro,.hero-purpose,.hero-choices').evaluateAll(elements => elements.every(el => el.scrollWidth <= el.clientWidth + 1));
    assert.ok(textFits, `${width}px headline/body/actions fit`);
    await page.locator('.interactive-hero').screenshot({ path: `output/playwright/hero-list-${width}.png` });
    await feature('idea').click(); await page.locator('.hero-another-idea').waitFor(); await stable(size, `${width}px idea`);
    if (width <= 420) {
      await page.locator('.hero-code-toggle').click();
      await tab('View').click();
      await source().focus();
      const scroll = await source().evaluate(el => { el.scrollTop = Math.min(40, el.scrollHeight - el.clientHeight); return el.scrollTop; });
      assert.ok(scroll > 0, 'Narrow code pane scrolls');
      await tab('Application').click(); await tab('View').click();
      assert.equal(await source().evaluate(el => el.scrollTop), scroll);
      await page.locator('.interactive-hero').screenshot({ path: `output/playwright/hero-code-${width}.png` });
      await page.locator('.hero-code-toggle').click();
    }
    await page.locator('.interactive-hero').screenshot({ path: `output/playwright/hero-interactive-${width}.png` });
  }
  console.log('PASS visual/responsive checks: 980/792/390/320px exact interaction footprints, fitting type, aligned list/cards, optional small-screen code and retained scroll');

  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.route('**/hero-answers.json', route => route.fulfill({ status: 503, body: 'Test failure' }));
  await page.locator('.hero-replay').click();
  await page.locator('.hero-answer h2').filter({ hasText: 'couldn’t prepare' }).waitFor();
  await page.unroute('**/hero-answers.json');
  await page.locator('.hero-replay').click(); await ready();
  console.log('PASS failed preparation and replay recovery');

  await page.goto(base); await ready();
  assert.equal(await page.locator('.interactive-hero').count(), 1);
  assert.equal(await page.locator('#application-slot').count(), 0);
  assert.equal(await page.locator('.night-copy h1').innerText(), 'The frontend framework for coding agents');
  assert.equal(await page.locator('.night-actions a[href="/why/"]').count(), 1);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const copySkill = page.getByRole('button', { name:'Copy skill installation command' });
  const feedback = page.locator('.night-intro [role=status]');
  assert.equal((await copySkill.innerText()).trim(), 'Copy');
  assert.equal(await page.locator('.site-footer p').innerText(), 'Pull a few strings.');
  await copySkill.press('Enter');
  await feedback.filter({ hasText:'Copied' }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'npx marionette@latest skill');
  assert.ok(await copySkill.evaluate(el => el === document.activeElement));
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value:undefined }));
  await copySkill.press('Space');
  await feedback.filter({ hasText:'Copy the selected command.' }).waitFor();
  assert.equal(await page.evaluate(() => getSelection().toString()), 'npx marionette@latest skill');
  console.log('PASS installer command keyboard copy and manual selection fallback');
  assert.deepEqual(errors, []);
  console.log('PASS normal homepage uses the Application with no legacy header or page errors');
  await page.close();

  // Motion binds independently of the delayed hero module or data.
  // Releasing the module also exercises motion binding to the newly mounted rig.
  for (const resource of ['module', 'answers']) {
    const delayed = await newPageWithStubbedContext7(browser, { viewport: { width: 1440, height: 1080 }, reducedMotion: 'reduce' });
    delayed.on('pageerror', error => errors.push(error.message));
    let release;
    let markHeld;
    const held = new Promise(resolve => { markHeld = resolve; });
    await delayed.route(resource === 'module' ? '**/assets/hero.js*' : '**/hero-answers.json', route => {
      release = () => route.continue();
      markHeld();
    });
    await delayed.goto(base);
    await held;
    await delayed.locator('.motion-toggle:visible').waitFor();
    assert.equal(await delayed.evaluate(() => Boolean(window.MarionetteHero?.inspect().ready)), false);
    await release();
    await delayed.waitForFunction(() => window.MarionetteHero?.inspect().ready);
    await delayed.locator('.interactive-opening.thread-connected').waitFor();
    assert.equal(await delayed.evaluate(() => {
      const opening = document.querySelector('.opening-act');
      const card = opening.querySelector('.demo').getBoundingClientRect();
      const bounds = opening.getBoundingClientRect();
      const path = opening.querySelector('.opening-thread path').getAttribute('d');
      const [, x, y] = path.match(/^M ([\d.]+) ([\d.]+)/).map(Number);
      return Math.abs(x - (card.right - bounds.left - 6)) < 1 && Math.abs(y - (card.top - bounds.top)) < 1;
    }), true, 'Connector uses the mounted live code panel');
    await delayed.evaluate(() => scrollTo(0, 150));
    await delayed.waitForFunction(() => {
      const opening = document.querySelector('.opening-act');
      const [, , y] = opening.querySelector('.opening-thread path').getAttribute('d').match(/^M ([\d.]+) ([\d.]+)/).map(Number);
      return Math.abs(y - (opening.querySelector('.demo').getBoundingClientRect().top - opening.getBoundingClientRect().top)) < 1;
    });
    await delayed.close();
  }
  console.log('PASS delayed hero module/data: independent motion controls, live rig binding and sticky connector');

  const failed = await newPageWithStubbedContext7(browser, { viewport: { width: 320, height: 844 }, reducedMotion: 'reduce' });
  failed.on('pageerror', error => errors.push(error.message));
  await failed.route('**/hero-answers.json', route => route.fulfill({ status: 503, body: 'Test failure' }));
  await failed.goto(base);
  await failed.getByRole('heading', { name: 'The header couldn’t prepare its answers.' }).waitFor();
  await usableHeader(failed, false);
  await failed.locator('.motion-toggle:visible').waitFor();
  const retry = failed.getByRole('button', { name: 'Retry startup', exact: true });
  assert.equal(await failed.locator('.hero-live-code').evaluate(el => el.open), false);
  assert.equal(await retry.isVisible(), true, 'Retry is outside the collapsed code disclosure');
  assert.equal(await retry.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const slot = el.closest('.hero-answer-slot').getBoundingClientRect();
    return rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= slot.bottom + 1;
  }), true, 'Narrow retry fits the reserved panel');
  await failed.screenshot({ path: 'output/playwright/hero-retry-320.png', fullPage: true });
  const timeOrigin = await failed.evaluate(() => performance.timeOrigin);
  await failed.unroute('**/hero-answers.json');
  await retry.focus();
  await retry.press('Enter');
  await failed.waitForFunction(() => window.MarionetteHero?.inspect().ready);
  assert.equal(await failed.evaluate(() => performance.timeOrigin), timeOrigin);
  assert.match(await failed.locator('.hero-initial-purpose').innerText(), /Your agent learns the patterns/);
  await failed.close();
  console.log('PASS failed startup: independent motion and visible 320px keyboard retry without reload');

  // Real links: no timer/preventDefault; modified click opens a new tab.
  const navContext = await browser.newContext();
  await stubContext7Widget(navContext);
  const nav = await navContext.newPage();
  nav.on('pageerror', error => errors.push(error.message));
  await nav.emulateMedia({ reducedMotion: 'reduce' });
  await navContext.route('**/why/', route => route.fulfill({ contentType: 'text/html', body: '<h1>Why Marionette</h1>' }));
  await navContext.route('**/docs/agent-start/', route => route.fulfill({ contentType: 'text/html', body: '<h1>Agent setup</h1>' }));
  await nav.goto(base); await nav.waitForFunction(() => window.MarionetteHero?.inspect().ready);
  await nav.waitForFunction(() => getComputedStyle(document.querySelector('.hero-support')).opacity === '1');
  const popupPromise = navContext.waitForEvent('page');
  await nav.locator('.hero-explore').click({ modifiers: ['ControlOrMeta'] });
  const popup = await popupPromise; await popup.bringToFront(); await popup.waitForURL('**/why/'); assert.equal(new URL(popup.url()).pathname, '/why/');
  assert.equal(new URL(nav.url()).search, ''); await popup.close();
  await nav.locator('.hero-equip').focus();
  await Promise.all([nav.waitForURL('**/docs/agent-start/'), nav.locator('.hero-equip').press('Enter')]);
  await nav.goto(base); await nav.waitForFunction(() => window.MarionetteHero?.inspect().ready);
  await Promise.all([nav.waitForURL('**/why/'), nav.locator('.hero-explore').click()]);
  await navContext.close();
  assert.deepEqual(errors, []);
  console.log('PASS navigation: ordinary Explore link, keyboard Equip link, modified-click new tab');


} finally { await browser?.close(); await close(); }
