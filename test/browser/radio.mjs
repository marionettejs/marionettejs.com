// Run after the site build. The checks exercise the live demo in its own iframe.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { builtSite } from './built-site.mjs';
import { getRecipe } from '../../site/assets/playground-recipes.js';
import { compileProject } from '../../tools/demo-project.js';

const radio = getRecipe({ id: 'owned-widget' });
const { sections } = compileProject({ title: radio.title, css: radio.css, files: radio.sourceFiles });
const { base, close } = await builtSite();
const browser = await chromium.launch();
try {
  for (const width of [320, 390, 768, 1440]) {
    const touch = width < 500;
    const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: touch });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(8000);
    await page.route(url => url.origin !== new URL(base).origin, route => route.abort());
    await page.goto(base + '/demos/#owned-widget');
    const frame = page.frameLocator('.example-preview iframe');
    const activate = locator => touch ? locator.tap() : locator.press('Enter');
    const pause = frame.locator('.pause-radio');
    const dial = frame.getByRole('slider', { name: 'Radio frequency' });
    const live = frame.locator('#experiment .radio-frames');
    const retired = frame.locator('.retired-radio');
    const swap = frame.locator('#replace-widget');
    const broadcast = frame.locator('#broadcast-radio');
    const checkFit = async () => {
      assert.ok(await frame.locator('#app').evaluate(app => {
        const title = app.querySelector('h1').getBoundingClientRect();
        const ghost = app.querySelector('.mascot').getBoundingClientRect();
        return document.documentElement.scrollWidth <= innerWidth && title.right < ghost.left &&
          [...app.querySelectorAll('button, .tuner, .radio-display')].every(el => el.scrollWidth <= el.clientWidth + 1);
      }), 'Radio fits at ' + width);
    };
    const checkSource = async ({file, symbol}, link) => {
      await activate(link);
      const {line, endLine} = sections[file][symbol];
      await page.getByText(file + ' · line ' + line + ' — ' + symbol, { exact: true }).waitFor();
      const selection = await page.locator('.example-source [role=tabpanel]:visible textarea').evaluate(el =>
        el.value.slice(el.selectionStart, el.selectionEnd));
      assert.equal(selection, radio.sourceFiles[file].split('\n').slice(line - 1, endLine).join('\n'));
    };
    const checkExcerpts = async () => {
      for (const link of await frame.locator('.source-link').all()) {
        await checkSource({file: await link.getAttribute('data-file'), symbol: await link.getAttribute('data-symbol')}, link);
      }
    };

    await pause.waitFor();
    await checkFit();
    if (width === 1440) {
      for (const [i, entry] of radio.readingGuide.entries()) {
        await checkSource(entry, page.locator('#example-reading-guide button').nth(i));
      }
      await checkExcerpts();
    }
    if (touch) await dial.tap({ position: { x: 16, y: 18 } });
    else await dial.press('ArrowRight');
    assert.notEqual(await dial.inputValue(), '4');
    assert.equal(await frame.locator('.tuning b').innerText(), await dial.inputValue());
    await activate(pause);
    assert.match(await pause.innerText(), /Resume/);
    const last = await live.innerText();
    const wave = await frame.locator('.receiver .equalizer i').evaluateAll(bars => bars.map(bar => bar.style.transform));
    await activate(broadcast);
    assert.match(await frame.locator('#experiment .widget').innerText(), /Broadcasts heard: 1/);
    assert.equal(await live.innerText(), last, 'paused frame number stays fixed through a delivery');
    await activate(swap);
    assert.equal(await retired.locator('.radio-frames').innerText(), last);
    assert.deepEqual(await retired.locator('i').evaluateAll(bars => bars.map(bar => bar.style.transform)), wave);
    if (width === 1440) await checkExcerpts();
    for (let i = 0; i < 2; i++) await activate(broadcast);
    assert.match(await frame.locator('#experiment .widget').innerText(), /Broadcasts heard: 2/);
    assert.match(await retired.locator('.widget').innerText(), /Broadcasts heard: 1/);
    await checkFit();
    if (width === 1440) await checkExcerpts();
    await activate(frame.locator('#destroy-owner'));
    assert.equal(await frame.locator('#experiment').innerText(), '');
    assert.match(await frame.locator('.story').innerText(), /off the air/);
    if (width === 1440) await checkExcerpts();
    const state = await page.evaluate(() => window.MarionetteExamples.inspect());
    assert.deepEqual(state.preview.recipe.checks.filter(c => c.observed).map(c => c.id).sort(),
      radio.checks.map(c => c.id).sort());
    assert.deepEqual(errors, []);
    console.log('PASS', width, touch ? 'touch' : 'keyboard', 'tune, paused delivery, frozen strip, live-only reception, cleanup',
      width === 1440 ? 'and all running source links' : '');
    await page.close();
  }
} finally {
  await browser.close();
  await close();
}
