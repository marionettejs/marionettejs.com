import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { starter, version, revision, validateApp, validateAction, runnerDocument, standaloneDocument } from '../site/assets/playground-runtime.js';

import { runtime } from '../site/assets/workshop-starter.js';
import { codePenData } from '../site/assets/playground-export.js';

test('CodePen export preserves the draft and exact runtime without HTML parser breakouts', async () => {
  const vendor = await readFile(new URL('../site/vendor/demos.js', import.meta.url), 'utf8');
  const license = await readFile(new URL('../site/vendor/DEMOS-LICENSE.txt', import.meta.url), 'utf8');
  const app = { ...starter, title: 'Quotes " & 한국어 </script>', code: `${starter.code}\n// unsaved edit: </script>` };
  const output = codePenData(app, vendor, license);
  assert.equal(output.title, app.title);
  assert.ok(output.description.includes(`marionette@${version}`));
  assert.ok(output.description.includes(revision));
  assert.ok(output.js.endsWith(app.code));
  assert.ok(output.css.endsWith(app.css));
  const runtime = JSON.parse(output.html.match(/<script[^>]*>([\s\S]*)<\/script>/)[1]);
  assert.deepEqual(runtime, { vendor, license });
  const hostile = codePenData(app, '</script><img src=x onerror=alert(1)>', license);
  assert.equal((hostile.html.match(/<\/script>/g) || []).length, 1);
  assert.ok(!hostile.html.includes('<img'));
  assert.throws(() => codePenData({ ...app, code: '' }, vendor, license));
});

test('the brief delivers runtime and ownership first, with the exact starter available separately', async () => {
  const brief = await readFile(new URL('../dist/agent-prompt.md', import.meta.url), 'utf8');
  assert.ok(!brief.includes(starter.code), 'Reading the brief must not require the full starter source');
  assert.ok(brief.length <= 4000, 'The workshop brief should fit on its opening 4,000-character page');
  const firstPage = brief.slice(0, 4000);
  for (const contract of [`marionette@${version}`, '`@mnjs/html` ' + runtime.html.version, 'prepareStart(options, { signal })', 'showView', 'setDataApi(DataApi)', 'showChildView']) {
    assert.ok(firstPage.includes(contract), `Runtime and ownership must be on the opening page: ${contract}`);
  }
  assert.equal(starter.code, (await readFile(new URL('../site/workshop/app.js', import.meta.url), 'utf8')).trimEnd());
  assert.equal(starter.css, await readFile(new URL('../site/workshop/style.css', import.meta.url), 'utf8'));
  assert.ok(!brief.includes('<!-- playground-starter -->'));
  assert.ok(brief.includes(`marionette@${version}`));
  assert.doesNotMatch(brief, /\{\{[^}]+\}\}/);
  assert.ok(brief.includes(`https://github.com/marionettejs/marionette/blob/${revision}/docs/api.md`), 'Workshop API guidance must match its runtime revision');
});

test('app submissions reject malformed, oversized and extra inputs before execution', () => {
  assert.deepEqual(validateApp(starter), starter);
  for (const input of [null, [], {}, { ...starter, title: '' }, { ...starter, code: ' ' },
    { ...starter, code: 'a'.repeat(60001) }, { ...starter, css: 'a'.repeat(20001) },
    { ...starter, css: null }, { ...starter, url: 'https://example.com' }]) {
    assert.throws(() => validateApp(input));
  }
  const copy = validateApp(starter);
  copy.code = 'changed';
  assert.notEqual(copy.code, starter.code);
});

test('preview interactions accept only bounded control ids and explicit actions', () => {
  assert.deepEqual(validateAction({ id: 'celebrate', action: 'click' }), { id: 'celebrate', action: 'click' });
  assert.deepEqual(validateAction({ id: 'idea', action: 'input', value: '' }), { id: 'idea', action: 'input', value: '' });
  for (const input of [null, [], {}, { id: 'a', action: 'navigate' },
    { id: '#app button', action: 'click' }, { id: 'a', action: 'input' },
    { id: 'a', action: 'click', value: 'extra' }, { id: 'a', action: 'click', url: 'extra' },
    { id: 'a', action: 'input', value: 'x'.repeat(2001) }]) assert.throws(() => validateAction(input));
});

test('HTML parser breakouts stay inside serialized app data and policy precedes execution', () => {
  const attack = '</script><img src=x onerror="parent.compromised=true"><script>';
  const output = runnerDocument({ app: { title: attack, code: `document.querySelector('#app').textContent=${JSON.stringify(attack)}`, css: `/* ${attack} */` }, vendor: '// pinned', token: randomUUID() });
  assert.equal((output.match(/<script\b/g) || []).length, 1);
  assert.equal((output.match(/<\/script>/g) || []).length, 1);
  assert.ok(!output.includes('<img src=x'));
  assert.ok(output.indexOf('Content-Security-Policy') < output.indexOf('<script'));
  assert.match(output, /connect-src 'none'/);
  assert.match(output, /frame-src 'none'; worker-src 'none'/);
  assert.ok(!output.includes("'unsafe-eval'"));
  assert.throws(() => runnerDocument({ app: starter, vendor: '', token: '" onload="attack' }));
});

test('download contains the same pinned library, license and sandboxed standalone app', async () => {
  const vendor = await readFile(new URL('../site/vendor/demos.js', import.meta.url), 'utf8');
  const license = await readFile(new URL('../site/vendor/DEMOS-LICENSE.txt', import.meta.url), 'utf8');
  const output = standaloneDocument(starter, vendor, license, randomUUID());
  assert.match(output, /sandbox="allow-scripts allow-forms"/);
  assert.ok(!output.includes('allow-same-origin'));
  assert.ok(!output.includes('<script src='));
  assert.ok(output.includes(revision));
  assert.match(output, /MIT/);
  const runner = output.match(/srcdoc="([^"]*)"/)[1].replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&');
  const config = JSON.parse(runner.slice(runner.indexOf('})({"app":') + 3, runner.indexOf('}, async function importProject') + 1));
  assert.equal(config.vendor, vendor);
  assert.deepEqual(config.app, starter);
  assert.equal(config.standalone, true);
});

test('canonical recipe catalog rejects unknown ids and stays pinned to the demo', async () => {
  const { recipes, listRecipes, getRecipe, recipeRuntime } = await import('../site/assets/playground-recipes.js');
  const provenance = JSON.parse(await readFile(new URL('../content/provenance.json', import.meta.url), 'utf8'));
  assert.equal(version, recipeRuntime.version);
  assert.equal(revision, recipeRuntime.revision);
  assert.equal(recipeRuntime.version, provenance.packageVersion);
  assert.equal(recipeRuntime.revision, provenance.libraryRevision);
  assert.equal(new Set(recipes.map(recipe => recipe.id)).size, recipes.length);
  assert.ok(listRecipes().every(recipe => !('code' in recipe) && !('css' in recipe)));
  for (const recipe of recipes) {
    assert.equal(new Set(recipe.docs).size, recipe.docs.length, `Duplicate documentation links: ${recipe.id}`);
    assert.deepEqual(recipe.sourceFiles, getRecipe({ id: recipe.id }).sourceFiles);
    assert.match(recipe.sourceFiles['main.js'], /import .* from/);
    for (const path of recipe.docs) await readFile(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
  }
  for (const input of [null, [], {}, { id: '../secret' }, { id: 'list-detail', url: 'https://example.com' }]) assert.throws(() => getRecipe(input));
});


test('recipe discovery and load results cannot mutate subsequent canonical metadata', async () => {
  const { listRecipes, getRecipe } = await import('../site/assets/playground-recipes.js');
  const original = getRecipe({ id: 'list-detail' });
  const listed = listRecipes().find(recipe => recipe.id === original.id);
  listed.docs[0] = '/changed/';
  listed.checks[0].expected = false;
  listed.runtime.version = 'changed';
  const loaded = getRecipe({ id: original.id });
  loaded.docs.push('/extra/');
  loaded.checks[0].id = 'changed';
  loaded.runtime.revision = 'changed';
  loaded.sourceFiles['app.js'] = 'changed';
  assert.deepEqual(getRecipe({ id: original.id }), original);
  const { css, sourceFiles, ...metadata } = original;
  assert.deepEqual(listRecipes().find(recipe => recipe.id === original.id), metadata);
});
