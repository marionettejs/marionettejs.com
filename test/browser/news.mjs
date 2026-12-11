import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { staticServer } from './static-server.mjs';
import { resolve } from 'node:path';
import { newsItems, newsPosts, featuredNewsPath } from '../../content/news.mjs';
import { anniversary } from '../../content/news/anniversary.mjs';
import { reactShowYourWork } from '../../content/news/react-show-your-work/index.mjs';
import { aiCost } from '../../content/news/ai-cost/index.mjs';

const categoryCount = category => newsItems.filter(item => item.categories.includes(category)).length;

const { base, close } = process.env.NEWS_PREVIEW_URL ? { base: process.env.NEWS_PREVIEW_URL, close: async () => {} } : await staticServer({ root: resolve('dist'), types: { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' } });
const browser = await chromium.launch({ headless: true });
await mkdir('output/playwright/news', { recursive: true });
try {
  const page = await browser.newPage();
  await page.route('https://**/*', route => route.abort());
  const decodeImages = async () => page.locator('main img').evaluateAll(async images => {
    await Promise.all(images.map(async img => { img.loading = 'eager'; await img.decode(); }));
    return images.every(img => img.naturalWidth > 0);
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/news/`);
  const filter = name => page.getByRole('button', { name, exact: true });
  const stories = page.locator('[data-news-item]:visible');
  await filter('All').waitFor();
  const unchangedHistory = await page.evaluate(() => history.length);
  await filter('All').click();
  assert.equal(await page.evaluate(() => history.length), unchangedHistory);
  assert.equal(await stories.count(), newsItems.length);
  assert.equal(await page.locator('.news-feature').count(), 1);
  assert.equal(await page.locator('.news-feature').getAttribute('data-news-path'), featuredNewsPath);
  assert.deepEqual(await page.locator('[data-news-chronological] [data-news-item]').evaluateAll(items => items.map(item => item.dataset.newsPath)), newsItems.filter(item => item.path !== featuredNewsPath).map(item => item.path));
  assert.equal(await filter('Interview').count(), 0);
  assert.equal(await filter('Experiment').count(), 0);
  assert.equal(await page.getByRole('navigation', { name: 'Main navigation' }).locator('[aria-current=page]').innerText(), 'News');
  for (const category of ['Release', 'Case Study', 'Research', 'Story']) {
    await filter(category).focus();
    await page.keyboard.press('Enter');
    assert.equal(await stories.count(), categoryCount(category));
    assert.equal(await filter(category).getAttribute('aria-pressed'), 'true');
    assert.ok((await page.getByRole('status').innerText()).includes(category));
  }
  assert.equal(await page.locator('[data-news-empty]').isVisible(), false);
  // Exercise the existing empty/reset flow with a feed fixture that has no research.
  await page.route('**/news/?empty-fixture=1', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/data-categories="[^"]*"/g, 'data-categories="Fixture"') });
  });
  await page.goto(`${base}/news/?empty-fixture=1`);
  await filter('Research').click();
  assert.equal(await stories.count(), 0);
  assert.equal(await page.locator('[data-news-empty]').isVisible(), true);
  await filter('See all news').click();
  assert.equal(await stories.count(), newsItems.length);
  assert.equal(await filter('All').evaluate(el => el === document.activeElement), true);
  await page.goto(`${base}/news/`);
  await filter('Case Study').click();
  const selectedHistory = await page.evaluate(() => history.length);
  await filter('Case Study').click();
  assert.equal(await page.evaluate(() => history.length), selectedHistory);
  await page.reload();
  await filter('Case Study').waitFor();
  assert.equal(await stories.count(), categoryCount('Case Study'));
  await filter('Release').click();
  await page.goBack();
  assert.equal(await stories.count(), categoryCount('Case Study'));
  await page.goto(`${base}/news/?category=Unknown`);
  await filter('All').waitFor();
  assert.equal(await stories.count(), newsItems.length);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of ['/news/', ...newsPosts.map(item => item.path)]) {
      await page.goto(base + route);
      assert.equal(await decodeImages(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${route} at ${width}`);
      assert.equal(await page.locator('h1').count(), 1);
      const current = page.getByRole('navigation', { name: 'Main navigation' }).locator('[aria-current=page]');
      assert.equal(await current.count(), route === '/news/' ? 1 : 0);
      assert.equal(await page.locator('.news-draft').count(), 0);
      if (route === '/news/realworld-agent-maintenance/') {
        assert.equal(await page.locator('.news-tags').innerText(), 'Research');
        assert.equal(await page.locator('.news-byline time').getAttribute('datetime'), '2026-10-14');
        assert.equal(await page.locator('.news-byline time').innerText(), 'October 14, 2026');
        const outcomes = page.locator('.news-maintenance-results>div');
        assert.equal(await outcomes.count(), 2);
        assert.equal(await outcomes.nth(0).locator('dd strong').innerText(), '44 / 44');
        assert.ok((await outcomes.nth(0).innerText()).includes('Three unit tests'));
        assert.equal(await outcomes.nth(1).locator('dd strong').innerText(), '11 / 11');
        const hero = page.locator('.news-hero img');
        assert.equal(await hero.getAttribute('width'), '1672');
        assert.equal(await hero.getAttribute('height'), '941');
        const heroBox = await hero.boundingBox();
        assert.ok(Math.abs(heroBox.width / heroBox.height - 1672 / 941) < 0.001);
        assert.ok((await page.locator('#filter-example-caption').innerText()).includes('Illustrative example'));
        const method = page.locator('#method');
        assert.equal(await method.evaluate(el => el.open), false);
        await method.locator('summary').press('Enter');
        assert.equal(await method.evaluate(el => el.open), true);
        assert.ok((await method.innerText()).includes('unscored'));
        await method.locator('summary').press('Enter');
        assert.equal(await method.evaluate(el => el.open), false);
        await page.locator('a[href="#race"]').click();
        assert.equal(await method.evaluate(el => el.open), true);
        assert.equal(await page.locator('#race').isVisible(), true);
        await method.locator('summary').press('Enter');
        assert.equal(await method.evaluate(el => el.open), false);
      }
      if (route === reactShowYourWork.path) {
        assert.deepEqual((await page.locator('.news-prose h2').allTextContents()).slice(0, 3), ['Speed', 'Memory', 'Code shipped']);
        const crops = await page.locator('.news-benchmark-crop').evaluateAll(links => links.map(link => {
          const img = link.querySelector('img');
          const bounds = link.getBoundingClientRect();
          const imageBounds = img.getBoundingClientRect();
          const scale = imageBounds.width / img.naturalWidth;
          return {
            screenshotWidth: img.naturalWidth,
            screen: bounds.height,
            full: imageBounds.height,
            start: (bounds.top - imageBounds.top) / scale,
            end: (bounds.bottom - imageBounds.top) / scale,
            clips: getComputedStyle(link).overflow === 'hidden',
            href: link.getAttribute('href')
          };
        }));
        assert.equal(crops.length, 3);
        assert.ok(crops.every(crop => crop.screenshotWidth === 883 && crop.clips && crop.screen < crop.full && crop.href.endsWith('/chrome158-keyed-results.jpg')));
        [[0, 733], [737, 1029], [1033, 1356]].forEach(([start, end], index) => {
          assert.ok(Math.abs(crops[index].start - start) < 0.25, `crop ${index} starts at its source row at width ${width}`);
          assert.ok(Math.abs(crops[index].end - end) < 0.25, `crop ${index} ends at its source row at width ${width}`);
        });
        const hero = page.locator('.news-hero img');
        assert.equal(await hero.getAttribute('src'), '/assets/news/react-show-your-work/hero.webp');
        assert.equal(await hero.evaluate(img => img.naturalWidth), 1672);
        assert.equal(await hero.evaluate(img => img.naturalHeight), 941);
        for (const label of ['Speed comparison', 'Memory comparison', 'Code shipped comparison']) {
          assert.equal(await page.getByRole('region', { name: label }).count(), 1);
        }
        const related = page.locator('footer[aria-label="Related story"]');
        const link = related.getByRole('link', { name: 'The AI Cost of Marionette' });
        assert.equal(await link.count(), 1);
        assert.equal(await link.getAttribute('href'), aiCost.path);
        await link.focus();
        assert.equal(await link.evaluate(el => el === document.activeElement), true);
        if (width === 390) {
          await page.keyboard.press('Enter');
          await page.waitForURL(base + aiCost.path);
          await page.goto(base + route);
        }
      }
      if (route === '/news/ai-cost-of-marionette/') {
        assert.equal(await page.locator('[data-benchmark]').count(), 7);
        const chart = page.locator('[data-benchmark="cost"]');
        await chart.getByRole('checkbox').check();
        assert.equal(await chart.locator('[data-table]').isVisible(), true);
        assert.equal(await chart.locator('[data-plot]').isVisible(), false);
        await chart.getByRole('combobox').selectOption('name');
        assert.equal(await chart.locator('tbody th').first().innerText(), 'Angular');
        await chart.getByRole('checkbox').uncheck();
        assert.equal(await chart.locator('[data-plot]').isVisible(), true);
      }
      if (route === '/news/introducing-marionette-5/') {
        assert.equal(await page.locator('.news-prose figure').count(), 2);
        assert.equal(await page.locator('.news-pullquote blockquote').innerText(), 'The human ergonomics of the code were about code review and not saving keystrokes.');
        const capture = page.locator('.news-case-capture img');
        assert.equal(await capture.getAttribute('src'), '/assets/case-studies/vikunja/task-dark.png');
        await capture.scrollIntoViewIfNeeded();
        await capture.evaluate(img => img.decode());
        assert.equal(await capture.evaluate(img => Math.abs(img.getBoundingClientRect().width / img.getBoundingClientRect().height - 1.6) < 0.01), true);
        assert.equal(await page.locator('.news-case-capture figcaption a').getAttribute('href'), '/case-studies/vikunja/');
        await page.locator('.news-pullquote').screenshot({ path: `output/playwright/news/pullquote-${width}.png` });
        await page.locator('.news-case-capture').screenshot({ path: `output/playwright/news/capture-${width}.png` });
      }
      await page.screenshot({ path: `output/playwright/news/${route === '/news/' ? 'feed' : route.split('/').filter(Boolean).at(-1)}-${width}.png`, fullPage: true });
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${base}${anniversary.path}`);
  const flames = page.locator('.candle-flame');
  assert.equal(await flames.count(), 15);
  const candle = number => page.getByRole('button', { name: `Blow out candle ${number}`, exact: true });
  await candle(1).hover();
  assert.equal(await candle(1).getAttribute('aria-pressed'), 'true');
  assert.equal(await flames.count(), 14);
  const smoke = page.locator('.candle-smoke');
  await smoke.waitFor({ state: 'attached' });
  assert.equal(await smoke.evaluate(el => getComputedStyle(el).animationIterationCount), '1');
  await smoke.waitFor({ state: 'detached' });
  const keyboardButton = await candle(2).elementHandle();
  await candle(2).focus();
  await candle(2).press('Enter');
  assert.equal(await flames.count(), 13);
  assert.equal(await candle(2).getAttribute('aria-pressed'), 'true');
  // The HTML renderer updates the existing button rather than replacing it.
  assert.equal(await keyboardButton.evaluate(el => el === document.activeElement), true);
  const source = page.locator('.cake-preview-code details');
  assert.equal(await source.evaluate(el => el.open), false);
  await source.getByText('Show code', { exact: true }).click();
  assert.match(await source.locator('code').innerText(), /getRegion\('flame'\)\.empty\(\)/);
  assert.match(await source.locator('code').innerText(), /const Candles = CollectionView\.extend/);
  const pauseFlicker = page.getByRole('checkbox', { name: 'Pause flicker' });
  await pauseFlicker.check();
  assert.equal(await flames.first().evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await flames.first().evaluate(el => getComputedStyle(el).animationName), 'none');
  assert.equal(await pauseFlicker.isVisible(), false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  const confetti = page.locator('.birthday-confetti');
  for (let number = 3; number < 15; number++) await candle(number).press('Enter');
  assert.equal(await flames.count(), 1);
  assert.equal(await confetti.count(), 0);
  await candle(15).press('Enter');
  await confetti.waitFor();
  assert.deepEqual(await confetti.boundingBox(), { x: 0, y: 0, width: 1280, height: 900 });
  assert.equal(await confetti.evaluate(el => getComputedStyle(el).pointerEvents), 'none');
  assert.equal(await page.locator('#cake-result').innerText(), 'Happy 15th, Marionette!');
  await confetti.waitFor({ state: 'detached' });
  await candle(15).press('Enter');
  assert.equal(await confetti.count(), 0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await candle(1).waitFor();
  for (let number = 1; number <= 15; number++) await candle(number).press('Enter');
  assert.equal(await flames.count(), 0);
  assert.equal(await confetti.count(), 0);
  assert.equal(await page.locator('#cake-result').innerText(), 'Happy 15th, Marionette!');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  await page.goto(`${base}/news/wear-your-very-specific-opinions/`);
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'index, follow');
  assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'), '2026-09-08');
  assert.equal(await page.locator('.news-byline time').innerText(), 'September 8, 2026');
  await page.goto(`${base}/news/introducing-marionette-5/`);
  const interview = JSON.parse(await readFile('content/news/launch-interview.json', 'utf8'));
  const expectedSpeakers = interview.turns.filter((turn, index, turns) => !index || turn.speaker !== turns[index - 1].speaker).map(turn => turn.speaker);
  assert.deepEqual(await page.locator('.news-speaker').allTextContents(), expectedSpeakers);
  assert.deepEqual(await page.locator('.news-prose section h2').allTextContents(), [...interview.turns.filter(turn => turn.question).map(turn => turn.text), 'Try it in your project.']);
  assert.equal(await page.locator('.news-prose section h2').first().innerText(), 'What brought you back to v5?');
  assert.ok(!(await page.locator('.news-prose').innerText()).includes('This interview has been edited from our conversations.'));
  assert.ok((await page.locator('.news-prose').innerText()).includes('Well, I noticed agents were doing more and more of my coding, and I started wondering whether I should abandon Marionette and move to one of the major frameworks.'));
  assert.ok(!(await page.locator('.news-prose').innerText()).includes('I don’t know much about Svelte'));
  const contents = page.getByRole('navigation', { name: 'In this conversation' });
  for (const link of await contents.getByRole('link').all()) {
    assert.equal(await page.locator(await link.getAttribute('href')).count(), 1);
  }
  const staticPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await staticPage.route('https://**/*', route => route.abort());
  await staticPage.goto(`${base}/news/`);
  assert.equal(await staticPage.locator('[data-news-item]:visible').count(), newsItems.length);
  assert.equal(await staticPage.locator('[data-news-controls]').isVisible(), false);
  for (const route of ['/case-studies/realworld/', '/case-studies/roundingwell/', '/case-studies/vikunja/']) {
    assert.equal((await staticPage.goto(base + route)).status(), 200);
    assert.equal(await staticPage.locator('link[rel=canonical]').getAttribute('href'), `https://marionettejs.com${route}`);
    assert.equal(await staticPage.getByRole('navigation', { name: 'Main navigation' }).locator('[aria-current=page]').count(), 0);
  }
  await staticPage.goto(base + '/');
  assert.ok(await staticPage.locator('main a[href^="/case-studies/"]').count());
  await page.route('**/__broken-lazy.png', route => route.abort());
  await page.evaluate(() => {
    const img = new Image(); img.loading = 'lazy'; img.style.marginTop = '100000px'; img.src = '/__broken-lazy.png';
    document.querySelector('main').append(img);
  });
  await assert.rejects(decodeImages());
  assert.deepEqual(errors, []);
  console.log('PASS News: editorial feature, chronological feed, multi-tags, Story article, speaker transitions, all filters, keyboard/focus, empty/reset, URL/reload/back, four widths, article anchors/metadata, no-JS, canonical case studies and homepage links.');
} finally { await browser.close(); await close(); }
