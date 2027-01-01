import test from 'node:test';
import assert from 'node:assert/strict';
import entries from '../content/ecosystem.json' with { type: 'json' };
import { catalogJson, ecosystem } from '../content/ecosystem.mjs';
import { recipeCatalog, recipes, ecosystemRecipes, recipeMarkdown } from '../content/ecosystem-recipes.mjs';
import { runnableExampleIds } from '../content/ecosystem-examples.mjs';
import { ecosystemDetailPages, ecosystemDetailRoutes } from '../content/ecosystem-details.mjs';

test('individual guides preserve package count, old recipe anchors and additive stable route metadata', () => {
  assert.equal(entries.length, 108);
  assert.deepEqual(catalogJson.entries, entries);
  assert.equal(catalogJson.schemaVersion, 1);
  assert.deepEqual(ecosystemDetailRoutes.slice(0,24), ['/ecosystem/zag/', '/ecosystem/tanstack-virtual/', '/ecosystem/better-auth/', '/ecosystem/chart-js/', '/ecosystem/web-awesome/', '/ecosystem/tiptap/', '/ecosystem/tanstack-query-core/', '/ecosystem/msw/', '/ecosystem/hey-api/', '/ecosystem/vite-pwa/', '/ecosystem/gridstack/', '/ecosystem/astro-host/', '/ecosystem/mnjs-html/', '/ecosystem/mnjs-data/', '/ecosystem/mnjs-router/', '/ecosystem/mnjs-formkit/', '/ecosystem/storybook/', '/ecosystem/mnjs-test/', '/ecosystem/apollo-client/', '/ecosystem/socket-io-client/', '/ecosystem/fast-check/', '/ecosystem/media-chrome/', '/ecosystem/web-vitals/', '/ecosystem/sentry-browser/']);
  assert.deepEqual(catalogJson.details.map(row => row.url), ecosystemDetailRoutes);
  assert.equal(ecosystemDetailRoutes.length, 110);
  assert.equal(new Set(ecosystemDetailRoutes).size, 110);
  assert.deepEqual(recipes.filter(item => item.packageId).map(item => item.packageId).sort(), entries.map(entry => entry.id).sort());
  assert.deepEqual(recipes.filter(item => !item.packageId).map(item => item.id).sort(), ['astro-host', 'better-auth']);
  for (const entry of entries) assert.equal(ecosystem.body.includes('href="/ecosystem/' + entry.id + '/"'), !['marionette', 'mnjs-adapters'].includes(entry.id), entry.id);
  for (const recipe of recipeCatalog) {
    assert.equal(recipe.url, '/ecosystem/recipes/#' + recipe.id);
    assert.ok(ecosystemRecipes.body.includes('id="' + recipe.id + '"'));
    assert.ok(ecosystemRecipes.body.includes('href="' + recipe.detailUrl + '"'));
    if (recipe.packageId) {
      assert.ok(!ecosystem.body.includes('href="' + recipe.url + '"'));
      assert.equal(ecosystem.body.includes('href="' + recipe.detailUrl + '"'), !['marionette', 'mnjs-adapters'].includes(recipe.packageId));
    } else { assert.ok(['better-auth', 'astro-host'].includes(recipe.id)); assert.ok(ecosystem.body.includes('href="' + recipe.detailUrl + '"')); }
  }
  assert.equal(entries.some(entry => entry.id === 'better-auth'), false);
});

test('guide body includes ordinary evidence prose, code, cleanup, navigation and no fabricated package status', () => {
  for (const page of ecosystemDetailPages) {
    assert.equal(page.active, 'ecosystem');
    assert.equal(page.ecosystemDetail, true);
    assert.match(page.body, /<details id="evidence" class="ecosystem-detail-evidence"><summary>Evidence and limits<\/summary>/);
    assert.doesNotMatch(page.body, /<details id="evidence"[^>]*\bopen\b/);
    assert.equal([...page.body.matchAll(/<h1>/g)].length, 1);
    for (const id of ['installation','usage','ownership','evidence']) {
      assert.ok(page.body.includes('id="' + id + '"'));
      assert.ok(page.body.includes('href="#' + id + '"'));
    }
    assert.match(page.body, /aria-label="Breadcrumb"/);
    assert.match(page.body, /data-copy-ecosystem-code[^>]* hidden/);
    assert.match(page.body, /class="syntax-/);
    assert.doesNotMatch(page.body, /data-status=|data-recipe-evidence|<script|on(?:click|load)=/);
    assert.ok(page.body.includes('separate') || page.body.includes('Website-authored guidance'));
  }
  for (const id of ['marionette', 'mnjs-adapters']) {
    const page = ecosystemDetailPages.find(item => item.url === '/ecosystem/' + id + '/');
    assert.doesNotMatch(page.body, /category=core|category-core/);
    assert.match(page.body, /href="\/ecosystem\/">← Back to Ecosystem/);
  }
  const [zag, virtual, auth] = ecosystemDetailPages.map(page => page.body);
  assert.match(zag, /menu 1\.50\.0 closes both submenu and parent on Escape/);
  assert.match(zag, /@zag-js\/combobox/);
  assert.match(virtual, /64 px error/);
  assert.match(virtual, /current positional data-index/);
  assert.match(auth, /No version-pinned Marionette\/Better Auth runtime fixture/);
  assert.match(auth, /server authorizes protected requests/);
  for (const page of ecosystemDetailPages) {
    assert.doesNotMatch(page.body, /Versions and license|ecosystem-detail-versions|ecosystem-detail-license/);
    assert.match(page.body, /License information/);
  }
  for (const recipe of recipes.filter(item => item.code.includes('View.extend('))) {
    assert.match(recipe.code, /import\s+\{[^}]*\bView\b[^}]*\}\s+from 'marionette';/);
    assert.match(recipe.code, /= View\.extend\(/);
    assert.doesNotMatch(recipe.code, /mn\.View|Marionette\.View/);
  }
  assert.doesNotMatch(recipeMarkdown, /mn\.View|Marionette\.View/);
});

test('copyable code renders exact source text despite syntax highlighting', () => {
  const unescape = text => text.replace(/<\/?.*?>/g, '').replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&');
  for (const recipe of recipes) {
    const page = ecosystemDetailPages.find(item => item.url === recipe.detailUrl);
    for (const [suffix, source] of [['install', recipe.install], ['example', recipe.code]]) {
      const html = page.body.match(new RegExp('id="' + recipe.id + '-' + suffix + '"[^>]*>([\\s\\S]*?)</code>'))[1];
      assert.equal(unescape(html), source);
    }
  }
});


test('only the 81 qualified guide pages have a local Run example link and complete source downloads', () => {
  assert.equal(runnableExampleIds.length,81);
  for (const page of ecosystemDetailPages) {
    const recipe=recipes.find(item => item.detailUrl===page.url);
    const supported=runnableExampleIds.includes(recipe.id);
    assert.equal([...page.body.matchAll(/class="ecosystem-run-button"/g)].length,supported?1:0,page.url);
    assert.doesNotMatch(page.body,/ecosystem-stackblitz-form|https:\/\/stackblitz\.com\/run/);
    if(supported) {
      assert.ok(page.body.includes('href="'+page.url+'run/">Open full-size example'));
      assert.match(page.body,/data-run-toggle aria-expanded="false" aria-controls="[^"]+" hidden>Run example/);
      assert.ok(page.body.includes('data-run-src="'+page.url+'run/"'));
      assert.doesNotMatch(page.body,/<iframe/);
      assert.match(page.body,/Download example files/);
      assert.match(page.body,/npm run build/);
      assert.match(page.body,/npm exec --offline -- vite preview/);
      assert.doesNotMatch(page.body,/npm run dev/);
      if(recipe.source) assert.match(page.body,/id="helper-source"/);
      assert.match(page.body,/id="runnable-example"/);
    }
  }
});
