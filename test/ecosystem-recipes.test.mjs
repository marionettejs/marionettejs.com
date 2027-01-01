import { runnableExampleIds } from '../content/ecosystem-examples.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { normalizeReceipts } from '../scripts/normalize-ecosystem-receipts.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { runnableEvidence } from '../content/ecosystem-runnable-evidence.mjs';
import receipts from '../content/ecosystem-runnable-evidence.json' with {type:'json'};
import receiptRecords from '../content/ecosystem-runnable-receipts.json' with {type:'json'};
import { verifyReceiptClaim, receiptRecordDigest, isPublicReceiptExcerpt } from '../content/ecosystem-receipt-contract.mjs';
import { createHash } from 'node:crypto';
import entries from '../content/ecosystem.json' with { type: 'json' };
import { ecosystem, catalogJson } from '../content/ecosystem.mjs';
import { ecosystemRecipes, recipeCatalog, recipeMarkdown, recipes } from '../content/ecosystem-recipes.mjs';
import { ecosystemDetailPages, ecosystemDetailMarkdown } from '../content/ecosystem-details.mjs';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const sha = content => createHash('sha256').update(content).digest('hex');

test('recipe index is additive; package records and evidence are unchanged', () => {
  assert.equal(catalogJson.schemaVersion, 1);
  assert.deepEqual(catalogJson.entries, entries);
  assert.equal(catalogJson.recipes, recipeCatalog);
  assert.equal(recipeCatalog.length, 110);
  assert.equal(new Set(recipeCatalog.map(item => item.id)).size, recipeCatalog.length);
  for (const item of recipeCatalog) {
    assert.match(item.id, /^[a-z][a-z0-9-]*$/);
    assert.equal(item.url, `/ecosystem/recipes/#${item.id}`);
    assert.ok(item.keywords.length && item.keywords.every(keyword => typeof keyword === 'string'));
    assert.ok(item.limits.length > 20);
    assert.ok(item.documentation.length && item.documentation.every(doc => doc.url.startsWith('https://') || doc.url.startsWith('/docs/') || ecosystemDetailPages.some(page => page.url === doc.url)));
    if (item.packageId) {
      const record = entries.find(entry => entry.id === item.packageId);
      const firstPartyGuide = item.evidence === 'marionette-docs';
      assert.ok(record, item.id);
      if (firstPartyGuide) assert.equal(record.evidence.kind, 'marionette-docs');
      else assert.ok(['marionette-docs', 'upstream-docs'].includes(record.evidence.kind), item.id);
      if (['zag', 'virtual'].includes(item.id)) {
        assert.match(item.evidence, /^browser-tested-subset$/);
        assert.ok(Object.keys(item.versions).length > 0);
        assert.ok(item.source.url.startsWith('/ecosystem/recipes/source/'));
      } else {
        assert.equal(item.evidence, firstPartyGuide ? 'marionette-docs' : 'upstream-documented');
        assert.equal(item.versions, undefined);
        assert.equal(item.source, undefined);
      }
    } else {
      assert.ok(['better-auth', 'astro-host'].includes(item.id));
      assert.equal(item.evidence, 'upstream-documented');
      assert.equal(item.versions, undefined);
      assert.equal(item.source, undefined);
    }
  }
});

test('guide and linked sources are static with meaningful evidence and exact helper bytes', async () => {
  assert.doesNotMatch(ecosystem.body, /href="\/ecosystem\/recipes\/">Integration recipes/);
  for (const item of recipeCatalog.filter(item => item.packageId)) assert.equal(ecosystem.body.includes(`href="${item.detailUrl}"`), !['marionette', 'mnjs-adapters'].includes(item.packageId));
  const { body } = ecosystemRecipes;
  assert.doesNotMatch(body, /<script|data-ecosystem-search|on(?:click|load)=/);
  for (const item of recipeCatalog) {
    assert.equal([...body.matchAll(new RegExp(`id="${item.id}"`, 'g'))].length, 1);
    assert.ok(body.includes(`href="${item.detailUrl}"`));
    assert.ok(body.includes(item.title));
    assert.ok(recipeMarkdown.includes(item.title));
    assert.ok(recipeMarkdown.includes(item.detailUrl));
  }
  assert.equal(ecosystemRecipes.noindex,true);
  assert.doesNotMatch(body, /<pre|<code|Evidence and limits|Ownership and cleanup/);
  assert.doesNotMatch(recipeMarkdown, /```|## Usage|## Evidence and limits/);
  const canonical = ecosystemDetailPages.map(page => page.body).join('\n');
  assert.match(canonical, /menu 1\.50\.0 closes both submenu and parent on Escape/);
  assert.match(canonical, /current positional data-index/);
  assert.match(canonical, /64 px error/);
  assert.match(canonical, /No version-pinned Marionette\/Better Auth runtime fixture/);
  assert.doesNotMatch(body, /ecosystem-recipe-evidence|data-recipe-evidence/);
  assert.match(canonical, /Website-authored guidance/);
  assert.match(canonical, /not runtime-tested|not been runtime-qualified/);
  assert.equal(ecosystemDetailMarkdown.length, recipeCatalog.length);
  for (const recipe of recipes) {
    const md = ecosystemDetailMarkdown.find(item => item.url === recipe.detailUrl + 'guide.md');
    assert.ok(md.body.includes(recipe.code));
    assert.ok(md.body.includes(recipe.tested));
    assert.ok(md.body.includes(recipe.limit));
    assert.ok(recipeMarkdown.includes(md.url));
  }
  const unescape = html => html.replace(/<[^>]+>/g,'').replaceAll('&quot;','"').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&');
  for (const recipe of recipes.filter(item => item.source)) {
    const page=ecosystemDetailPages.find(item=>item.url===recipe.detailUrl);
    const match=page.body.match(new RegExp('id="' + recipe.id + '-helper"[^>]*>([\\s\\S]*?)</code>'));
    assert.ok(match && match[1].includes('class="syntax-'));
    const raw=await read('site'+recipe.source.url);
    assert.equal(unescape(match[1]),raw);
    assert.ok(ecosystemDetailMarkdown.find(item=>item.url===page.ecosystemMarkdown).body.includes(raw));
  }
  assert.equal(sha(await read('site/ecosystem/recipes/source/zag-port.js.txt')), 'be64a9133ff63771294d242998023c9879821461c45214b3c948dfdeac72791d');
  assert.equal(sha(await read('site/ecosystem/recipes/source/virtual-controller.js.txt')), 'cecf14e14a7ea2bbb6626f759ab1fb6776c1167531eb76e84ffcf57a5dd3ebee');
});

test('runnable evidence is distinct from directory and guide evidence', () => {
  const withDemos = recipeCatalog.filter(entry => entry.runnableExample);
  assert.equal(withDemos.length, runnableExampleIds.length);
  for (const item of withDemos) {
    const runnable = item.runnableExample;
    const v = runnable.verification;
    assert.equal(runnable.schemaVersion, 1);
    assert.equal(v.kind, 'browser-tested-example');
    assert.ok(v.runtimeText || v.declaredSourceDependencies);
    assert.match(v.recordedChecks, /^PASS /);
    for (const digest of [v.qualificationReceiptSha256, v.qualificationRecordSha256, v.sourceSetSha256, v.runTreeSha256, runnable.notices.sha256])
      assert.match(digest, /^[a-f0-9]{64}$/);
    assert.ok(runnable.sourceFiles.every(file => file.url.startsWith('/ecosystem/') && /^[a-f0-9]{64}$/.test(file.sha256)));
    const md = ecosystemDetailMarkdown.find(guide => guide.url === item.markdownUrl).body;
    assert.ok(md.includes('Runnable example — separately browser-tested'));
    assert.ok(md.includes(v.recordedChecks));
    assert.ok(md.includes('Integration guidance evidence and limits'));
    assert.equal(item.evidence, recipes.find(recipe => recipe.id === item.id).evidence);
  }
  for (const item of recipeCatalog.filter(entry => !entry.runnableExample))
    assert.equal(ecosystemDetailMarkdown.find(guide => guide.url === item.markdownUrl).body.includes('Runnable example — separately browser-tested'), false);
});

test('an altered runnable source or bundle cannot inherit an older browser PASS', () => {
  const r = recipeCatalog.find(item => item.id === 'flowbite').runnableExample;
  const example = {run:r.runUrl,title:r.title,description:r.verification.scopeText,versions:r.verification.runtimeText};
  const sources = Object.fromEntries(r.sourceFiles.map(({name,url}) => [name,url]));
  const mutate = suffix => (url, encoding) => {
    const bytes = readFileSync(url, encoding);
    return url.pathname.endsWith(suffix) ? Buffer.concat([Buffer.from(bytes),Buffer.from('\n// changed bytes\n')]) : bytes;
  };
  assert.equal(runnableEvidence('flowbite',example,sources).verification.runTreeSha256,r.verification.runTreeSha256);
  assert.throws(() => runnableEvidence('flowbite',example,sources,mutate('/source/index.js.txt')),/Unqualified runnable source changes/);
  const flowbiteBundles = readdirSync(new URL('../site'+r.runUrl+'assets/', import.meta.url)).filter(name => /^index-.*\.js$/.test(name));
  assert.equal(flowbiteBundles.length, 1, 'qualify mutation against actual current Flowbite bundle');
  assert.throws(() => runnableEvidence('flowbite',example,sources,mutate('/assets/'+flowbiteBundles[0])),/Unqualified runnable artifact changes/);
  assert.throws(() => runnableEvidence('unqualified-example',example,sources),/Missing actual runnable browser receipt/);
  const grid = recipeCatalog.find(item => item.id === 'ag-grid').runnableExample;
  const gridExample = {run:grid.runUrl,title:grid.title,description:grid.verification.scopeText,versions:grid.verification.runtimeText};
  const gridSources = Object.fromEntries(grid.sourceFiles.map(({name,url}) => [name,url]));
  assert.equal(runnableEvidence('ag-grid',gridExample,gridSources).verification.runTreeSha256,grid.verification.runTreeSha256);
  assert.throws(() => runnableEvidence('ag-grid',gridExample,gridSources,mutate('/source/index.js.txt')),/Unqualified runnable source changes/);
  const bundles = readdirSync(new URL('../site'+grid.runUrl+'assets/', import.meta.url)).filter(name => /^index-.*\.js$/.test(name));
  assert.equal(bundles.length, 1, 'qualify mutation against actual current bundle');
  assert.throws(() => runnableEvidence('ag-grid',gridExample,gridSources,mutate('/assets/'+bundles[0])),/Unqualified runnable artifact changes/);
});


test('normalized historical receipt binds each scope and exact artifact claim, without publishing raw logs',()=>{
  const actualIds=[];
  for(const [source,record] of Object.entries(receiptRecords)) {
    assert.equal(record.sourceReceiptSha256,source);
    assert.equal(receiptRecordDigest(record),record.recordSha256);
    for(const id of Object.keys(record.claims)) {actualIds.push(id);assert.equal(verifyReceiptClaim(id,receipts[id],receiptRecords),record.recordSha256);}
  }
  assert.deepEqual(actualIds.sort(),Object.keys(receipts).sort());
  const id='flowbite',raw=receipts[id],source=raw.receiptSha256;
  for(const field of ['sourceSetSha256','runTreeSha256','recordedChecks']) {
    assert.throws(()=>verifyReceiptClaim(id,{...raw,[field]:field==='recordedChecks'?raw.recordedChecks+' Changed scope.':'0'.repeat(64)},receiptRecords),/Browser receipt claim differs/);
  }
  const changed=structuredClone(receiptRecords);changed[source].excerpts[0]+=' Changed excerpt.';
  assert.throws(()=>verifyReceiptClaim(id,raw,changed),/Missing or changed normalized browser receipt/);
  const missing=structuredClone(receiptRecords);delete missing[source];
  assert.throws(()=>verifyReceiptClaim(id,raw,missing),/Missing or changed normalized browser receipt/);
  const wrong=structuredClone(receiptRecords);delete wrong[source].claims[id];wrong[source].recordSha256=receiptRecordDigest(wrong[source]);
  assert.throws(()=>verifyReceiptClaim(id,raw,wrong),/Browser receipt claim differs/);
});


test('receipt normalization uses actual hash-matching inputs, filters private paths, and is deterministic',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'receipt-normalization-'));t.after(()=>rm(dir,{recursive:true,force:true}));
  // Synthetic unit fixture only: test the normalization contract, not browser coverage.
  const rejected = [
    'PASS ftp://example.invalid/test', 'PASS //example.invalid/test',
    'PASS [2001:db8::1]', 'PASS 2001:db8::2', 'PASS ::1', 'PASS /opt/example/result',
    'PASS C:/example/result.log', String.raw`PASS C:\example\result.log`, String.raw`PASS \\example\share\result.log`,
    'PASS local path /tmp/example-folder/result.log',
  ];
  for (const line of rejected) assert.equal(isPublicReceiptExcerpt(line),false,line);
  assert.equal(isPublicReceiptExcerpt('PASS sample actual control'),true);
  const payload=['PASS sample actual control',...rejected,''].join('\n');
  const receipt={receiptSha256:sha(payload),recordedChecks:'PASS sample actual control',sourceSetSha256:'a'.repeat(64),runTreeSha256:'b'.repeat(64)};
  const file=join(dir,receipt.receiptSha256+'.txt');await writeFile(file,payload);
  const records=await normalizeReceipts({sample:receipt},dir);
  assert.deepEqual(records[receipt.receiptSha256].excerpts,['PASS sample actual control']);
  assert.deepEqual(await normalizeReceipts({sample:receipt},dir),records);
  const changed=structuredClone(records);changed[receipt.receiptSha256].excerpts.push('PASS /tmp/example-folder/result.log');
  changed[receipt.receiptSha256].recordSha256=receiptRecordDigest(changed[receipt.receiptSha256]);
  assert.throws(()=>verifyReceiptClaim('sample',receipt,changed),/Missing or changed normalized browser receipt/);
  await writeFile(file,payload+'Different byte');
  await assert.rejects(normalizeReceipts({sample:receipt},dir),/Historical receipt bytes differ/);
});
