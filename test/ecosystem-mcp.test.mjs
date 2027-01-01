import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { catalogJson } from '../content/ecosystem.mjs';
import { ecosystemDetailMarkdown } from '../content/ecosystem-details.mjs';
import { runnableExampleIds } from '../content/ecosystem-examples.mjs';
import { createEcosystemIndex } from '../content/ecosystem-index.mjs';
import { loadEcosystemSnapshot } from '../mcp/ecosystem-load.mjs';
import { createEcosystemSnapshot, verifyEcosystemSnapshot } from '../mcp/ecosystem-integrity.mjs';
import { createEcosystemSupport } from '../mcp/ecosystem.mjs';
import { verifyEcosystemPublication, readCanonical, validatePublicationOrigin } from '../scripts/verify-ecosystem.mjs';
import { writeEcosystemArtifacts } from '../scripts/write-ecosystem-artifacts.mjs';
const hash=value=>createHash('sha256').update(value).digest('hex'),copy=obj=>JSON.parse(JSON.stringify(obj));
const snapshot=loadEcosystemSnapshot(),index=verifyEcosystemSnapshot(snapshot);
const revision=snapshot.provenance.corpusSha256;

function traverse(idx, args={}) {
  let offset=0,total,ids=[];
  do { const page=idx.search({...args,offset,limit:5});assert.equal(page.offset,offset);total??=page.total;assert.equal(page.total,total);
    ids.push(...page.results.map(row=>row.id));offset=page.nextOffset;
  }while(offset!==null);
  assert.equal(ids.length,total);assert.equal(ids.length,new Set(ids).size);
  return ids;
}
test('all catalog results and categories are traversable with deterministic pagination; growth beyond one page works',()=>{
  const summary=index.summary();
  assert.equal(summary.packageCount,catalogJson.entries.length);
  assert.equal(summary.guideCount,catalogJson.recipes.length);
  assert.equal(summary.runnableCount,runnableExampleIds.length);
  const all=traverse(index);assert.equal(all.length,catalogJson.entries.length+catalogJson.recipes.filter(r=>r.packageId===null).length);
  const categories=summary.categories.flatMap(cat=>{
    const ids=traverse(index,{category:cat.id});
    const expected=cat.id==='application-guides' ? catalogJson.recipes.filter(r=>r.packageId===null).map(r=>r.id) :
      catalogJson.entries.filter(row=>(row.categories??[row.category]).includes(cat.id)).map(row=>row.id);
    assert.deepEqual(ids.sort(),expected.sort(),cat.id);
    assert.equal(ids.length,cat.count);
    return ids;
  });
  assert.deepEqual([...new Set(categories)].sort(),[...all].sort());
  const end=index.search({offset:100_000,limit:20});assert.deepEqual(end.results,[]);assert.equal(end.nextOffset,null);
  const grown=copy(catalogJson),base=grown.entries.find(row=>row.category==='data');
  for(let n=0;n<10;n++)grown.entries.push({...base,id:'sample-growth-'+n,name:'Synthetic growth fixture '+n});
  const larger=verifyEcosystemSnapshot(createEcosystemSnapshot(grown,ecosystemDetailMarkdown));
  assert.ok(larger.search({category:'data'}).total>20);
  assert.equal(traverse(larger,{category:'data'}).length,index.search({category:'data'}).total+10);
  assert.deepEqual(traverse(index,{query:'chart'}),traverse(index,{query:'chart'}));
});
test('ranking, exact guide IDs, explicit missing and tested evidence, nested link data',()=>{
  assert.equal(index.search({query:'ZAG'}).results[0].id,'zag');
  assert.equal(index.search({query:'@mnjs/data'}).results[0].id,'mnjs-data');
  const virtual=index.search({query:'TanStack Virtual'}).results[0];assert.equal(virtual.id,'tanstack-virtual');assert.equal(virtual.guide.id,'virtual');
  assert.throws(()=>index.guide('tanstack-virtual'),/exact guide.id/);
  assert.equal(index.guide('virtual').packageId,'tanstack-virtual');
  assert.deepEqual(index.search({category:'application-guides'}).results.map(row=>row.id).sort(),['astro-host','better-auth']);
  assert.deepEqual(index.search({query:'the and'}).results,[]);
  const chart=index.search({query:'chart for a dashboard'});
  assert.ok(chart.results.length);assert.ok(chart.results.every(row=>!row.matchedTerms.includes('for')&&!row.matchedTerms.includes('a')));
  assert.ok(chart.results.some(row=>row.id==='chart-js'));assert.equal(index.search({query:'zzzzqnotapackage'}).total,0);
  const example=index.guide('chart-js');assert.equal(example.evidence,'upstream-documented');assert.equal(example.runnableExample.verification.kind,'browser-tested-example');
  const row=index.search({query:'Chart.js'}).results[0];assert.ok(row.directoryEvidence);assert.ok(row.license);assert.equal(row.guide.runnableExample.verification.kind,'browser-tested-example');
  const noExample=catalogJson.recipes.find(recipe=>!recipe.runnableExample);
  if(noExample)assert.equal(index.guide(noExample.id).runnableExample,undefined);
  const unverified=copy(catalogJson),r=unverified.recipes.find(recipe=>recipe.runnableExample);
  r.runnableExample.verification={kind:'unverified'};
  const fixture=verifyEcosystemSnapshot(createEcosystemSnapshot(unverified,ecosystemDetailMarkdown));
  assert.equal(fixture.guide(r.id).runnableExample.verification.kind,'unverified');
  for(const args of [{offset:-1},{offset:100001},{limit:0},{limit:21},{query:'x'.repeat(201)},{category:'unknown'}])assert.throws(()=>index.search(args));
  for(const id of ['unknown-guide','https://example.com/guide.md','Unrelated'])assert.throws(()=>index.guide(id));
});
test('every guide and actual runnable source/notices/trees retain exact hashes and separate qualification scope',async()=>{
  const site = new URL('../site/',import.meta.url);
  const readSite=path=>readFile(new URL(path.slice(1),site));
  async function walk(dir){let paths=[];for(const item of await readdir(new URL(dir.slice(1),site),{withFileTypes:true})){
    const path=dir+item.name;if(item.isDirectory())paths.push(...await walk(path+'/'));else{assert.ok(item.isFile());paths.push(path);}
  }return paths;}
  for(const recipe of catalogJson.recipes){
    const guide=index.guide(recipe.id),original=ecosystemDetailMarkdown.find(x=>x.url===recipe.markdownUrl);
    assert.equal(guide.markdown,original.body);assert.equal(guide.sha256,hash(original.body));assert.equal(guide.evidence,recipe.evidence);
    assert.equal(guide.limits,recipe.limits);assert.ok(guide.markdown.includes(recipe.limits));
    assert.equal(guide.markdown.includes('The runnable example has separate verification above.'),Boolean(guide.runnableExample));
    const r=guide.runnableExample;
    if(!r)continue;
    assert.ok(guide.markdown.includes('Runnable example — separately browser-tested'));assert.ok(guide.markdown.includes('Integration guidance evidence and limits'));
    assert.equal(r.verification.kind,'browser-tested-example');assert.ok(r.verification.runtimeText||r.verification.declaredSourceDependencies);
    assert.match(r.verification.recordedChecks,/^PASS /);
    assert.equal(hash(await readSite(r.notices.url)),r.notices.sha256);
    for(const f of r.sourceFiles)assert.equal(hash(await readSite(f.url)),f.sha256);
    assert.equal(hash(JSON.stringify([...r.sourceFiles].sort((a,b)=>a.url.localeCompare(b.url,'en')))),r.verification.sourceSetSha256);
    const paths=(await walk(r.runUrl)).sort();assert.ok(paths.includes(r.runUrl+'index.html'));
    const tree=await Promise.all(paths.map(async url=>({url,sha256:hash(await readSite(url))})));
    assert.equal(hash(JSON.stringify(tree)),r.verification.runTreeSha256);
  }
});
test('illustrative guide limitations do not deny separately tested examples',()=> {
  for(const id of ['chart-js','floating-ui','ag-grid']){
    const guide=index.guide(id);
    assert.equal(guide.evidence,'upstream-documented');
    assert.equal(guide.runnableExample.verification.kind,'browser-tested-example');
    assert.match(guide.limits,/guide's illustrative excerpt|guide's excerpt/);
    assert.doesNotMatch(guide.limits,/No browser-tested Marionette|not a tested integration/i);
  }
  const better=index.guide('better-auth');
  assert.equal(better.runnableExample,undefined);
  assert.doesNotMatch(better.markdown,/runnable example[^\n]*verification above/i);
});
test('new routing and jQuery examples retain narrow direct and embedded browser scope',()=>{
  for(const id of ['universal-router','isorouter-core','wayfinder','jquery']){
    const guide=index.guide(id);
    assert.equal(guide.evidence,id==='jquery'?'marionette-docs':'upstream-documented');
    assert.equal(guide.runnableExample.verification.kind,'browser-tested-example');
    assert.match(guide.runnableExample.verification.recordedChecks,new RegExp('^PASS '+id+' '));
  }
  const native=index.guide('isorouter-core');
  assert.match(native.runnableExample.verification.scopeText,/embedded example intentionally shows a disabled full-size fallback/);
  assert.match(native.runnableExample.verification.recordedChecks,/Explicit (?:opaque iframe|embedded full-size) fallback/);
  const wayfinder=index.guide('wayfinder');
  assert.match(wayfinder.runnableExample.verification.scopeText,/Forward intentionally disabled in memory mode/);
  assert.match(wayfinder.runnableExample.verification.recordedChecks,/Forward explicitly unsupported/);
  assert.equal(index.search({category:'routing'}).results.some(row=>row.id==='wayfinder'),true);
});
test('reject changed bodies, catalog, aggregate, missing guide digest, invalid evidence or collision',()=>{
  const mutators=[
    x=>x.guides[0].body+='changed',x=>delete x.guides[0].sha256,
    x=>x.catalog.entries[0].description+='changed',x=>x.provenance.corpusSha256='0'.repeat(64),
    x=>x.provenance.schemaVersion=2,x=>x.provenance.corpusKind='package-artifact',x=>x.provenance.packageVersion='5.3.0',
  ];
  for(const mutate of mutators){const damaged=copy(snapshot);mutate(damaged);assert.throws(()=>verifyEcosystemSnapshot(damaged));}
  for(const mutate of [
    c=>delete c.entries[0].evidence,c=>delete c.recipes[0].evidence,c=>c.recipes[0].evidence='guaranteed-compatible',
    c=>delete c.recipes.find(r=>r.evidence==='browser-tested-subset').versions,
    c=>c.recipes[0].markdownUrl='https://example.com/guide.md',c=>c.entries.push(c.entries[0]),
    c=>c.entries.push({...c.entries[0],id:'virtual'}),c=>c.categories.push({id:'application-guides',name:'Collision'}),
    c=>c.recipes.find(r=>r.runnableExample).runnableExample.verification.runTreeSha256='wrong',
  ]){const c=copy(catalogJson);mutate(c);assert.throws(()=>createEcosystemSnapshot(c,ecosystemDetailMarkdown));}
  assert.throws(()=>createEcosystemSnapshot(catalogJson,ecosystemDetailMarkdown.slice(1)));
  const tooLong=copy(ecosystemDetailMarkdown);tooLong[0].body='x'.repeat(12001);assert.throws(()=>createEcosystemSnapshot(catalogJson,tooLong),/guide Markdown or digest:/);
  assert.throws(()=>createEcosystemIndex(catalogJson,[]),/missing guide Markdown/);
});
test('catalog-only and guide-only changes advance independent digest and artifact writer emits exact bytes',async t=>{
  const changed=copy(catalogJson);changed.entries[0].description+=' Updated.';
  const a=createEcosystemSnapshot(changed,ecosystemDetailMarkdown);assert.notEqual(a.provenance.catalogSha256,snapshot.provenance.catalogSha256);assert.notEqual(a.provenance.corpusSha256,revision);
  const edited=copy(ecosystemDetailMarkdown);edited[0].body+='\nUpdated.\n';
  const b=createEcosystemSnapshot(catalogJson,edited);assert.equal(b.provenance.catalogSha256,snapshot.provenance.catalogSha256);assert.notEqual(b.provenance.corpusSha256,revision);
  assert.equal(b.provenance.packageVersion,undefined);
  const dir=await mkdtemp(join(tmpdir(),'ecosystem-artifacts-'));t.after(()=>rm(dir,{recursive:true,force:true}));
  const emitted=await writeEcosystemArtifacts(dir,catalogJson,ecosystemDetailMarkdown);
  assert.deepEqual(emitted.provenance,snapshot.provenance);
  assert.equal(hash(await readFile(resolve(dir,'ecosystem/catalog.json'))),snapshot.provenance.catalogSha256);
  const reordered=Object.fromEntries(Object.entries(catalogJson).reverse());
  assert.deepEqual(reordered,catalogJson);
  assert.notEqual(createEcosystemSnapshot(reordered,ecosystemDetailMarkdown).provenance.catalogSha256,snapshot.provenance.catalogSha256,'digest identifies exact served serialization, not semantic JSON');
  assert.deepEqual(JSON.parse(await readFile(resolve(dir,'ecosystem/revision.json'),'utf8')),snapshot.provenance);
  const markdown=await readFile(resolve(dir,'ecosystem/index.md'),'utf8');
  assert.ok(markdown.includes('[Machine-readable catalog]'));assert.equal(markdown.split('\n').filter(line=>line.startsWith('- ')).length,index.summary().categories.reduce((n,cat)=>n+cat.count,0));
  for(const g of snapshot.guides){assert.equal(hash(await readFile(resolve(dir,g.url.slice(1)))),g.sha256);assert.ok(markdown.includes(g.url));}
});
test('registration callbacks use actual Zod, revision-bound read-only pages and all canonical structured URLs',async()=>{
 const tools=new Map(),resources=new Map();
 const server={registerTool(name,options,callback){tools.set(name,{options,callback});},registerResource(name,uri,options,callback){resources.set(uri,{options,callback});}};
 createEcosystemSupport(snapshot).register(server);
 assert.deepEqual([...tools.keys()],['search_ecosystem','get_ecosystem_guide']);
 const resource=JSON.parse((await resources.get('marionette://ecosystem').callback(new URL('marionette://ecosystem'))).contents[0].text);
 assert.equal(resource.revisionUrl,'https://marionettejs.com/ecosystem/revision.json');assert.equal(resource.provenance.corpusSha256,revision);
 const invoke=async(name,args)=>{const t=tools.get(name);return t.callback(t.options.inputSchema.parse(args));};
 const page=await invoke('search_ecosystem',{query:'Chart.js',limit:1});
 assert.deepEqual(page.structuredContent,JSON.parse(page.content[0].text));
 assert.equal(page.structuredContent.results[0].guide.runnableExample.runUrl,'https://marionettejs.com/ecosystem/chart-js/run/');
 const body=(await invoke('get_ecosystem_guide',{id:'chart-js',expectedCorpusSha256:revision})).structuredContent;
 assert.equal(body.provenance.packageVersion,undefined);
 assert.equal(body.guide.markdown,index.guide('chart-js').markdown);
 assert.ok(body.guide.runnableExample.sourceFiles.every(f=>f.url.startsWith('https://marionettejs.com/')));
 const auth=(await invoke('get_ecosystem_guide',{id:'better-auth',expectedCorpusSha256:revision})).structuredContent.guide;
 assert.ok(auth.documentation.every(doc=>doc.url.startsWith('https://')));
 assert.ok((await invoke('search_ecosystem',{offset:1})).isError);
 assert.ok((await invoke('search_ecosystem',{offset:1,expectedCorpusSha256:'0'.repeat(64)})).isError);
 assert.ok((await invoke('get_ecosystem_guide',{id:'zag',expectedCorpusSha256:'0'.repeat(64)})).isError);
 assert.ok((await invoke('get_ecosystem_guide',{id:'tanstack-virtual',expectedCorpusSha256:revision})).isError);
 await assert.rejects(invoke('get_ecosystem_guide',{id:'zag'}));await assert.rejects(invoke('get_ecosystem_guide',{id:'zag',expectedCorpusSha256:revision,version:'latest'}));
 await assert.rejects(invoke('search_ecosystem',{limit:21}));
 for(const t of tools.values())assert.deepEqual(t.options.annotations,{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false});
});
test('fixed-reader postdeploy proof distinguishes stale Pages, stale Worker and mismatched deployed bytes',async()=>{
 const guide=index.guide('zag'),mcpGuide={...guide,markdownUrl:'https://marionettejs.com'+guide.markdownUrl},mcpResource={provenance:snapshot.provenance};
 const fixed=new Map([['/ecosystem/revision.json',JSON.stringify(snapshot.provenance)],['/ecosystem/catalog.json',JSON.stringify(catalogJson,null,2)+'\n'],...snapshot.guides.map(({url,body})=>[url,body])]);
 const visited=new Set(); let active=0,peak=0;
 const read=async path=>{assert.ok(fixed.has(path));visited.add(path);peak=Math.max(peak,++active);await new Promise(r=>setImmediate(r));active--;return fixed.get(path);};
 const published=await verifyEcosystemPublication(snapshot,mcpResource,mcpGuide,read);
 assert.equal(published.corpusSha256,revision);assert.equal(published.guidesVerified,snapshot.guides.length);
 assert.deepEqual([...visited].sort(),[...fixed.keys()].sort());assert.ok(peak<=8&&peak>1);
 const alternateOrigin='https://publication.example.invalid';
 const alternateVisited=new Set();
 await verifyEcosystemPublication(snapshot,mcpResource,mcpGuide,async (path,options)=>{
   assert.equal(options.siteOrigin,alternateOrigin);alternateVisited.add(path);return read(path);
 },{siteOrigin:alternateOrigin+'/'});
 assert.deepEqual([...alternateVisited].sort(),[...fixed.keys()].sort());
 assert.equal(validatePublicationOrigin(), 'https://marionettejs.com');
 for(const invalid of ['http://publication.example.invalid','https://user@publication.example.invalid','https://publication.example.invalid/path','https://publication.example.invalid?x=1','https://publication.example.invalid/#x']) {
   assert.throws(()=>validatePublicationOrigin(invalid),/Expected a plain HTTPS site origin/);
 }
 const different=snapshot.guides.find(x=>x.url!=='/ecosystem/zag/guide.md').url;
 await assert.rejects(verifyEcosystemPublication(snapshot,mcpResource,mcpGuide,async path=>path===different?'stale guide':read(path)),/Deployed canonical guide bytes differ/);
 const changed=copy(catalogJson);changed.entries[0].description+='Updated';
 const newer=createEcosystemSnapshot(changed,ecosystemDetailMarkdown);
 const readNew=async path=>path==='/ecosystem/revision.json'?JSON.stringify(newer.provenance):fixed.get(path);
 await assert.rejects(verifyEcosystemPublication(newer,mcpResource,mcpGuide,readNew),/Pages\/Worker ecosystem revision mismatch/);
 await assert.rejects(verifyEcosystemPublication(newer,{provenance:newer.provenance},mcpGuide,read),/Pages ecosystem revision differs/);
 await assert.rejects(verifyEcosystemPublication(snapshot,mcpResource,mcpGuide,async path=>path==='/ecosystem/catalog.json'?'wrong':read(path)),/catalog bytes differ/);
 await assert.rejects(verifyEcosystemPublication(snapshot,mcpResource,mcpGuide,async path=>path==='/ecosystem/zag/guide.md'?'wrong':read(path)),/guide bytes differ/);
});


test('canonical publication reader requires the served MIME type and has a bounded read deadline', async () => {
  const bytes=Buffer.from('Example guide 내용\n');
  const correct=async (url,options)=>{assert.equal(url,'https://marionettejs.com/ecosystem/zag/guide.md');assert.equal(options.redirect,'error');return new Response(bytes,{headers:{'content-type':'text/markdown; charset=utf-8'}});};
  assert.deepEqual(await readCanonical('/ecosystem/zag/guide.md',{fetcher:correct}),bytes);
  assert.deepEqual(await readCanonical('/ecosystem/zag/guide.md',{
    siteOrigin:'https://publication.example.invalid',fetcher:async(url,options)=>{
      assert.equal(url,'https://publication.example.invalid/ecosystem/zag/guide.md');
      assert.equal(options.redirect,'error');
      return new Response(bytes,{headers:{'content-type':'text/markdown'}});
    }}),bytes);
  await assert.rejects(readCanonical('/ecosystem/zag/guide.md',{fetcher:async()=>new Response(bytes,{headers:{'content-type':'text/plain'}})}),/Deployed content type differs/);
  await assert.rejects(readCanonical('/ecosystem/catalog.json',{fetcher:async()=>new Response('{}',{headers:{'content-type':'text/html'}})}),/Deployed content type differs/);
  // An ordinary unavailable response honors the same signal as native fetch.
  const stalled=async (_, {signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
  const keepAlive=setTimeout(()=>{},100);
  try { await assert.rejects(readCanonical('/ecosystem/catalog.json',{fetcher:stalled,timeout:10}),{name:'TimeoutError'}); }
  finally {clearTimeout(keepAlive);}
  const readBody=async (_, {signal})=>new Response(new ReadableStream({start(controller){controller.enqueue(bytes);signal.addEventListener('abort',()=>controller.error(signal.reason),{once:true});}}),{headers:{'content-type':'text/markdown'}});
  const keepBody=setTimeout(()=>{},100);
  try { await assert.rejects(readCanonical('/ecosystem/zag/guide.md',{fetcher:readBody,timeout:10}),{name:'TimeoutError'}); }
  finally {clearTimeout(keepBody);}
});
