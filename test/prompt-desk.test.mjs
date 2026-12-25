import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readChangedDesk, readDesk } from '../scripts/prompt-desk.mjs';
import { compileProject } from '../tools/demo-project.js';
import run from '../content/prompt-desk/run.json' with { type: 'json' };

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const project = ({ 'style.css': css, ...files }) => ({ title: 'Prompt Desk', css, files });

test('both acts of Prompt Desk compile as downloadable module projects', async () => {
  const [before, after] = [await readDesk(), await readChangedDesk()];
  for (const files of [before, after]) assert.ok(compileProject(project(files)).project.modules['main.js']);
  assert.notDeepEqual(before, after);
  assert.doesNotMatch(before['queue-views.js'], /Handover/);
  assert.match(after['queue-views.js'], /const Handover = View\.extend/);
});

test('the page prints the recorded request and the exact patch it runs', async () => {
  const page = await read('dist/demos/prompt-desk/index.html');
  const patch = await read('content/prompt-desk/handover.patch');
  assert.equal(await read('dist/demos/prompt-desk/handover.patch'), patch);
  assert.ok(page.includes(run.request.replaceAll("'", '&#39;')) || page.includes(run.request), 'The request must appear word for word');
  const counts = execFileSync('git', ['apply', '--numstat'], { input: patch, encoding: 'utf8' }).trim().split('\n').map(line => line.split('\t'));
  for (const [added, removed, file] of counts) {
    assert.match(page, new RegExp(`<code>${file.replace('.', '\\.')}</code><small><ins>\\+${added}</ins> <del>−${removed}</del>`), file);
  }
  const printed = page.match(/<div class="diff-set">[\s\S]*?<div class="change-checks">/)[0];
  assert.equal([...printed.matchAll(/class="diff-added"/g)].length, counts.reduce((sum, [added]) => sum + Number(added), 0));
  assert.deepEqual(JSON.parse(await read('dist/assets/prompt-desk/after.json')), await readChangedDesk());
});

test('the project README names every module an agent might need to change', async () => {
  const readme = await read('site/demos/prompt-desk/README.md');
  const files = Object.keys(await readDesk()).filter(name => name.endsWith('.js') && !['main.js', 'setup.js', 'show-data.js'].includes(name));
  for (const file of files) assert.ok(readme.includes(`\`${file}\``), file);
});

test('ownership releases retired Regions and child Applications while the desk stays open', async () => {
  const { createStrings } = await import('../site/assets/strings.js');
  const { EventEmitter } = await import('node:events');
  const owner = attrs => Object.assign(new EventEmitter(), attrs, {
    off() { this.removeAllListeners(); }
  });
  let region, view, child;
  function mount() {
    region = owner({ currentView:null, show() {} });
    view = owner({ getRegions:() => ({ thread:region }) });
    child = owner({ getName:() => 'note', getChildApps:() => ({}), getView:() => null });
  }
  mount();
  const root = owner({ getChildApps:() => ({ child }), getView:() => view });
  const trace = createStrings({ root });
  try {
    for (let i = 0; i < 6; ++i) {
      const old = [region, child];
      assert.equal(region.listenerCount('show'),1);
      assert.equal(child.listenerCount('stop'),1);
      view.emit('destroy');
      mount();
      root.emit('start');
      await new Promise(resolve => setTimeout(resolve,65));
      for (const item of old) assert.deepEqual(item.eventNames(),[]);
    }
  } finally { trace.stop(); }
  assert.deepEqual(region.eventNames(),[]);
  assert.deepEqual(child.eventNames(),[]);
});

test('the homepage retains the interactive header and links to the optional desk', async () => {
  const page = await read('dist/index.html');
  assert.match(page,/data-home-hero/);
  const title = 'Marionette — The frontend framework for coding agents';
  assert.ok(page.includes(`<title>${title}</title>`));
  for (const key of ['og:title', 'twitter:title']) assert.ok(page.includes(`"${key}" content="${title}"`));
  assert.match(await read('content/social-card.svg'), /coding agents/);
  assert.doesNotMatch(await read('content/social-card.svg'), /RC\.1/);
  assert.match(page,/href="\/demos\/prompt-desk\/"/);
  assert.doesNotMatch(page,/data-stage[ >]|stage-config|prompt-desk\.(?:js|css)|prompt-desk\/still/);
});

test('the public patch takes the Original ZIP to With handover with no duplicate lesson data', async t => {
  const { compactArchive } = await import('../tools/demo-project.js');
  const { default: AdmZip } = await import('adm-zip');
  const vendor = await read('site/vendor/demos.js');
  const license = await read('site/vendor/DEMOS-LICENSE.txt');
  const starter = await mkdtemp(join(tmpdir(), 'prompt-desk-starter-'));
  t.after(() => rm(starter, { recursive:true, force:true }));
  const original = await readDesk();
  for (const files of [original, await readChangedDesk()]) {
    const input = { ...project(files), includeSource:false, readme:await read('site/demos/prompt-desk/README.md') };
    const zip = await compactArchive(input, vendor, license);
    const archive = new AdmZip(Buffer.from(await zip.arrayBuffer()));
    assert.equal(archive.getEntry('source.js'),null);
    for (const [name,text] of Object.entries(input.files)) assert.equal(archive.readAsText(name),text);
    assert.equal(archive.readAsText('vendor/marionette.js'),vendor);
    assert.equal(archive.readAsText('vendor/LICENSE.txt'),license);
    assert.ok(zip.size < 70000, `${zip.size} bytes`);
    if (files === original) {
      archive.extractAllTo(starter);
      const patch = await read('dist/demos/prompt-desk/handover.patch');
      execFileSync('git', ['apply', '-'], { cwd:starter, input:patch });
    } else {
      for (const entry of archive.getEntries()) {
        if (!entry.isDirectory) assert.deepEqual(await readFile(join(starter, entry.entryName)), entry.getData(), entry.entryName);
      }
    }
  }
});
