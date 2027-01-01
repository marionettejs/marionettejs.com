import { ecosystemLocalRoute, interceptedMainAnalytics, deniedHomeAnalytics } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { builtSite } from './built-site.mjs';
import { checkEcosystemOwners } from './ecosystem-owner-checks.mjs';
import { checkEcosystemDetails } from './ecosystem-detail-checks.mjs';
import entries from '../../content/ecosystem.json' with { type: 'json' };

const { base, close } = await builtSite();
const browser = await chromium.launch({ headless: true, ...(process.env.MARIONETTE_CHROMIUM_PATH ? { executablePath:process.env.MARIONETTE_CHROMIUM_PATH, chromiumSandbox:true } : {}) });
try {
  await mkdir('output/playwright', { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const forbidden=[];
  const localOnly = page => page.route('**/*', ecosystemLocalRoute(base,forbidden));
  await localOnly(page);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Ecosystem' }).click();
  await page.waitForURL('**/ecosystem/');
  const search = page.getByRole('searchbox', { name: 'Search the ecosystem' });
  await search.waitFor();
  const cards = page.locator('[data-ecosystem-card]:visible');
  const count = page.locator('[data-ecosystem-count]');
  const listingCount = entries.length - 2;
  const dataCount = entries.filter(entry => (entry.categories ?? [entry.category]).includes('data')).length;
  assert.equal(await cards.count(), listingCount);
  assert.equal(await count.innerText(), `${listingCount} entries`);
  const featured = page.locator('[data-ecosystem-featured]');
  assert.equal(await featured.isVisible(), true);
  assert.ok(await featured.locator('a').count() > 0);
  assert.equal(await page.getByRole('link', { name: 'View guide for Zag', exact: true }).count(), 1);
  assert.equal(await cards.locator('a').count(), listingCount);
  const listButton = page.getByRole('button', { name: 'List', exact: true });
  await listButton.press('Enter');
  assert.equal(await listButton.getAttribute('aria-pressed'), 'true');
  assert.equal(new URL(page.url()).searchParams.get('view'), 'list');
  await page.reload();
  await listButton.waitFor();
  assert.equal(await listButton.getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Cards', exact: true }).press('Enter');
  assert.equal(new URL(page.url()).searchParams.get('view'), null);
  const publicCatalog = await (await page.request.get(base + '/ecosystem/catalog.json')).json();
  assert.equal(publicCatalog.schemaVersion, 1);
  assert.deepEqual(publicCatalog.entries, entries);
  await page.screenshot({ path: 'output/playwright/ecosystem-desktop.png' });
  const backbone=page.locator('[data-ecosystem-id="backbone"]');
  const retained=await backbone.elementHandle();
  // A deliberate keyboard category activation reveals results from below the fold.
  await page.locator('#category-testing').scrollIntoViewIfNeeded();
  const routeLink = page.locator('[data-ecosystem-category="routing"]');
  await routeLink.focus();
  await routeLink.press('Enter');
  await page.waitForFunction(() => {
    const heading = document.querySelector('.ecosystem-results-head').getBoundingClientRect();
    const first = document.querySelector('[data-ecosystem-card]:not([hidden])').getBoundingClientRect();
    return heading.top >= 0 && heading.bottom <= innerHeight && first.top < innerHeight - 24;
  });
  assert.equal(await routeLink.evaluate(el => document.activeElement === el), true);

  assert.equal(await cards.count(),entries.filter(entry=>(entry.categories??[entry.category]).includes('routing')).length);
  assert.equal(await backbone.evaluate(el=>el.closest('[data-ecosystem-group]').dataset.ecosystemGroup),'routing');
  assert.equal(await retained.evaluate(el=>el===document.querySelector('[data-ecosystem-id="backbone"]')),true);
  await page.locator('[data-ecosystem-category="all"]').press('Enter');
  assert.equal(await cards.count(),listingCount);
  assert.equal(await backbone.evaluate(el=>el.closest('[data-ecosystem-group]').dataset.ecosystemGroup),'data');


  await page.locator('[data-ecosystem-category="data"]').press('Enter');
  assert.equal(new URL(page.url()).searchParams.get('category'), 'data');
  assert.equal(await cards.count(), dataCount);
  assert.equal(await featured.isVisible(), false);
  assert.equal(await page.locator('[data-ecosystem-group="data"] [data-ecosystem-group-count]').innerText(), String(dataCount));
  assert.equal(await page.locator('[data-ecosystem-category="data"]').getAttribute('aria-current'), 'true');
  assert.equal(await page.locator('[data-ecosystem-group="core"]').count(), 0);
  assert.equal(await page.locator('.ecosystem-official:visible').count(), 0);
  assert.equal(await page.locator('[data-ecosystem-id="mnjs-radio"] img[src^="/assets/mark.svg"]:visible').count(), 1);

  await search.fill('@mnjs/radio');
  assert.equal(await cards.count(), 1);
  assert.equal(await count.innerText(), '1 entry');
  assert.equal(await page.locator('[data-ecosystem-group="data"] [data-ecosystem-group-count]').innerText(), '1');
  assert.match(await cards.first().innerText(), /@mnjs\/radio/);
  assert.equal(new URL(page.url()).searchParams.get('q'), '@mnjs/radio');
  await page.reload();
  await search.waitFor();
  assert.equal(await search.inputValue(), '@mnjs/radio');
  assert.equal(await cards.count(), 1);

  await search.fill('no-such-ecosystem-entry');
  assert.equal(await cards.count(), 0);
  assert.equal(await count.innerText(), '0 entries');
  assert.equal(await page.locator('[data-ecosystem-empty]').isVisible(), true);
  await page.getByRole('button', { name: 'Reset', exact: true }).press('Enter');
  assert.equal(await cards.count(), listingCount);
  assert.equal(await search.inputValue(), '');
  assert.equal(await search.evaluate(el => document.activeElement === el), true);
  assert.equal(await page.locator('[data-ecosystem-empty]').isVisible(), false);
  assert.equal(await featured.isVisible(), true);

  // Browser history restores both category and search rather than a stale view.
  await page.goBack();
  assert.equal(await search.inputValue(), 'no-such-ecosystem-entry');
  assert.equal(await cards.count(), 0);
  await page.goForward();
  assert.equal(await cards.count(), listingCount);
  await search.fill('virtual scrolling');
  assert.ok(await cards.count() > 0, 'capability aliases are searchable');
  await page.getByRole('button', { name: 'Reset', exact: true }).press('Enter');
  for (const width of [768, 430, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.locator('body').evaluate(el => el.scrollWidth <= innerWidth), true, `No overflow at ${width}`);
    if (width === 390) await page.screenshot({ path: 'output/playwright/ecosystem-mobile.png' });
  }
  assert.deepEqual(errors, []);
  await page.close();

  const staticPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await localOnly(staticPage);
  await staticPage.goto(base + '/ecosystem/');
  assert.equal(await staticPage.locator('[data-ecosystem-card]:visible').count(), listingCount);
  assert.equal(await staticPage.locator('[data-ecosystem-search]').isVisible(), false);
  await staticPage.locator('[data-ecosystem-category="data"]').click();
  await staticPage.waitForURL('**/ecosystem/?category=data#category-data');
  assert.equal(await staticPage.locator('[data-ecosystem-card]:visible').count(), listingCount);
  assert.equal(await staticPage.locator('#category-data').isVisible(), true);
  await staticPage.locator('[data-ecosystem-category="all"]').click();
  await staticPage.waitForURL('**/ecosystem/#catalog');
  assert.equal(new URL(staticPage.url()).search, '');
  assert.equal(await staticPage.getByRole('link', { name: /Contribute an entry/ }).count(), 1);
  await staticPage.locator('[data-ecosystem-category="routing"]').click();
  await staticPage.waitForURL('**/ecosystem/?category=routing#category-routing');
  assert.equal(await staticPage.locator('#category-routing .ecosystem-secondary a[href="/ecosystem/backbone/"]').count(),1);
  await staticPage.close();
  await checkEcosystemOwners({ browser, base, localOnly });
  await checkEcosystemDetails({ browser, base, localOnly });
  assert.deepEqual(forbidden,[]);
  console.log('Existing main analytics intercepted locally:', interceptedMainAnalytics.length, 'exact HOME analytics denied/no egress:', deniedHomeAnalytics.length);
  console.log('PASS ecosystem: direct entry, category and search, URL/reload/history, empty/reset/focus, responsive widths, and all entries accessible without JavaScript.');
} finally {
  await browser.close();
  await close();
}
