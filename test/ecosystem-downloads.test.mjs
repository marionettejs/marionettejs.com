import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { catalogJson } from '../content/ecosystem.mjs';
import { runnableExampleMarkdown } from '../content/ecosystem-examples.mjs';

const site = new URL('../site/',import.meta.url);
const read = url => readFileSync(new URL(url.replace(/^\//,''),site),'utf8');
const local = url => existsSync(new URL(url.replace(/^\//,''),site));
const pkg = name => JSON.parse(readFileSync(new URL('../node_modules/'+name+'/package.json',import.meta.url),'utf8'));
const examples = catalogJson.recipes.filter(r=>r.runnableExample);

test('all downloads use accurate project engine and local production-preview instructions',()=>{
  assert.equal(examples.length,81);
  const required=pkg('marionette').engines.node;
  assert.equal(required,pkg('@mnjs/html').engines.node);
  assert.equal(required,'^22.22.2 || >=24.15.0');
  const html=catalogJson.entries.find(r=>r.id==='mnjs-html');
  assert.equal(html.license,pkg('@mnjs/html').license);
  assert.match(html.terms,/packages\/html\/THIRD_PARTY_NOTICES\.md$/);
  for(const row of examples){
    const source=row.runnableExample.sourceFiles.find(f=>f.name==='package.json');
    const manifest=JSON.parse(read(source.url));
    assert.match(manifest.scripts.build,/\bvite build(?:\s|$)/);
    if(manifest.engines?.node)assert.equal(manifest.engines.node,required,row.id);
    const instructions=runnableExampleMarkdown(row.id);
    assert.match(instructions,/npm run build/);
    assert.match(instructions,/npm exec --offline -- vite preview/);
  }
  const calendar=examples.find(row=>row.id==='fullcalendar');
  const manifest=JSON.parse(read(calendar.runnableExample.sourceFiles.find(f=>f.name==='package.json').url));
  assert.equal(manifest.dependencies['temporal-polyfill'],'1.0.9');
});

test('standalone HTML points to intentional online guide resources; hosted source downloads have runnable filenames',()=>{
  for(const row of examples){
    const r=row.runnableExample,source=read(r.sourceFiles.find(f=>f.name==='index.html').url);
    // Website-specific links in the downloaded project cannot resolve to a local Vite directory.
    assert.doesNotMatch(source,/<a\b[^>]*href="(?:\/ecosystem\/[^"]*|\.\/source\/[^"]*|\.\/licenses\.(?:txt|json)|\.\/THIRD_PARTY_NOTICES\.txt|\.\.\/)"/,row.id);
    for(const tag of source.matchAll(/<a\b[^>]*href="https:\/\/marionettejs\.com(\/ecosystem\/[^"]+)"[^>]*>/g)){
      assert.doesNotMatch(tag[0],/\sdownload(?:[=> ]|$)/,row.id);
      const path=tag[1].split('#')[0];
      assert.ok(local(path)||catalogJson.recipes.some(recipe=>recipe.detailUrl===path),path);
    }
    const hosted=read(r.runUrl+'index.html');
    for(const tag of hosted.matchAll(/<a\b[^>]*href="([^"]+\.txt)"[^>]*\sdownload(?:="([^"]+)")?[^>]*>/g)){
      assert.equal(tag[2],tag[1].split('/').at(-1).slice(0,-4),row.id+' '+tag[1]);
    }
  }
});

test('published HTML license and exact package adapter attribution are present without altering artwork bytes',()=>{
  const notice=readFileSync(new URL('../node_modules/@mnjs/html/THIRD_PARTY_NOTICES.md',import.meta.url),'utf8');
  const adapter='## Marionette DOM adapter'+notice.split('## Marionette DOM adapter')[1].trimEnd();
  for(const row of examples){
    const dir=row.runnableExample.runUrl,txt=read(dir+'licenses.txt');
    if(/@mnjs\/html(?:@| )2\.0\.0/.test(txt))assert.ok(txt.includes(adapter),row.id+' package adapter notice');
    if(local(dir+'licenses.json')){
      for(const record of JSON.parse(read(dir+'licenses.json'))){
        if(record.name==='@mnjs/html'&&record.version==='2.0.0'&&record.identifier==='BSD-3-Clause AND MIT'&&typeof record.text==='string')assert.ok(record.text.includes(adapter),row.id+' HTML metadata notice');
      }
    }
  }
  const digest=url=>createHash('sha256').update(readFileSync(new URL(url,site))).digest('hex');
  const brand=read('/assets/ecosystem-brands/NOTICE.txt');
  assert.ok(brand.includes('License SHA256: '+digest('assets/ecosystem-brands/licenses/msw.txt')));
  assert.ok(brand.includes('Artwork source SHA256: '+digest('assets/ecosystem-brands/msw.svg')));
  assert.equal(local('/assets/ecosystem-demo-tone.css'),false);
  assert.equal(local('/ecosystem/fflate/run/assets/style-26caed756aab.css'),false);
});
