import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import brands from '../content/ecosystem-brands.json' with { type: 'json' };
import { ecosystem } from '../content/ecosystem.mjs';
import { directoryIdentifier, directoryIdentifierIds } from '../content/ecosystem-identifiers.mjs';

test('approved artwork is local, intact and decorative, with neutral marks elsewhere', () => {
  const {body} = ecosystem;
  for (const {path,sha256,licenseNotice,licenseSha256} of Object.values(brands)) {
    assert.match(path, /^\/assets\/[a-z0-9/-]+\.(?:svg|png|ico|jpg)$/);
    assert.equal(createHash('sha256').update(readFileSync(new URL('../site'+path,import.meta.url))).digest('hex'),sha256);
    if (licenseNotice) assert.equal(createHash('sha256').update(readFileSync(new URL('../site'+licenseNotice,import.meta.url))).digest('hex'),licenseSha256);
  }
  const cards = [...body.matchAll(/data-ecosystem-id="([^"]+)"[\s\S]*?<\/article>/g)];
  assert.equal(cards.length,106);
  const marked = cards.filter(([html]) => /<img src="\/assets\//.test(html));
  assert.equal(marked.length,85);
  const generated = cards.filter(([html]) => html.includes(' data-generated-mark='));
  assert.equal(generated.length,21);
  assert.deepEqual(generated.map(([,id])=>id).sort(),[...directoryIdentifierIds].filter(id=>!brands[id]).sort());
  assert.equal(new Set(directoryIdentifierIds.map(directoryIdentifier)).size,71);
  assert.throws(()=>directoryIdentifier('toString'), /Missing directory-created identifier/);
  for(const [html,id] of generated) {
    assert.match(html, /class="ecosystem-library-mark ecosystem-generated-mark" aria-hidden="true"/);
    assert.ok(html.includes(directoryIdentifier(id)));
    assert.doesNotMatch(html, /<img /);
  }
  assert.ok(body.includes('directory-created identifiers, not vendor logos'));
  assert.ok(cards.every(([html])=>!html.includes('ecosystem-official')));
  assert.ok(body.includes('PDF.js logo by Mozilla Foundation'));
  assert.ok(body.includes('https://creativecommons.org/licenses/by-sa/2.5/'));
  assert.ok(cards.find(([,name])=>name==='filepond')[0].includes('/assets/ecosystem-brands/filepond-compact.png'));
  assert.ok(cards.find(([,name])=>name==='storybook')[0].includes('aria-label="View guide for Storybook"'));
  assert.ok(cards.find(([,name])=>name==='storybook')[0].includes(brands.storybook.path));
  assert.ok(cards.find(([,name])=>name==='i18next')[0].includes(brands.i18next.path));
  for(const id of ['jquery','lit','lit-html']) assert.ok(cards.find(([,name])=>name===id)[0].includes(directoryIdentifier(id)));
  assert.equal(Object.keys(brands).length,76);
  const marks = Object.values(brands).filter(brand => brand.carousel !== false);
  assert.equal(marks.length,65);
  assert.deepEqual(Object.entries(brands).filter(([,v])=>v.carousel===false).map(([k])=>k).sort(),['apollo-client', 'choices-js', 'dexie', 'fuse-js', 'hls-js', 'marionette', 'pdf-js', 'playwright', 'skeletor', 'vite', 'vitest']);
  assert.equal(new Set(marks.map(v=>v.cardDark?.path||v.path)).size,65);
  assert.equal(new Set(marks.map(v=>v.cardDark?.sha256||v.sha256)).size,65);
  assert.equal(brands.marionette.carousel,false);
  assert.ok(body.includes('href="/assets/ecosystem-brands/NOTICE.txt"'));
  const embedded = body.match(/data-brand-marks="([^"]+)"/)[1].replaceAll('&quot;','"');
  assert.deepEqual(JSON.parse(embedded),Object.fromEntries(marks.map(brand=>[brand.cardDark?.path || brand.path, brand.cardTone==='black'?'monochrome':brand.cardTone==='dark-mono'?'white-mono':brand.cardLightSurface?'light-circle':'dark'])));
  for (const brand of Object.values(brands).filter(brand=>brand.carousel===false)) assert.ok(!embedded.includes(brand.path));
  for (const [html] of cards) assert.match(html, /class="ecosystem-library-mark(?: ecosystem-generated-mark)?" aria-hidden="true"/);
  for (const id of ['uppy','vaadin-web-components','apache-echarts']) {
    const [html] = cards.find(([,name]) => name===id);
    assert.doesNotMatch(html, /<img /);
  }
  const ring=body.match(/class="ecosystem-brand-ring" aria-hidden="true">([\s\S]*?)<\/div>\s*<\/div>/)[1];
  assert.equal([...ring.matchAll(/<img src="([^"]+)" alt=""/g)].length,5);
  assert.equal(new Set([...ring.matchAll(/<img src="([^"]+)" alt=""/g)].map(x=>x[1])).size,5);
  assert.ok(body.indexOf('data-ecosystem-brands')<body.indexOf('106 libraries and tools'));
  assert.ok(body.includes('Discover what works with Marionette.'));
  assert.match(body, /<div class="ecosystem-toolbar-heading">[\s\S]*?data-brand-pause/);
  assert.equal((body.match(/data-brand-pause/g)||[]).length,1);
  assert.doesNotMatch(body.match(/<section class="ecosystem-heading"[\s\S]*?<\/section>/)[0],/data-brand-pause/);
});
