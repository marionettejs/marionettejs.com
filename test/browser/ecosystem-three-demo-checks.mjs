import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {inflateRawSync} from 'node:zlib';
const ids=['mnjs-router','dompurify','fflate'];

// Only inspect the tiny synthetic archive created by this fixture; no external or user-supplied ZIPs.
function checkOwnZip(bytes){
 const entries={};let offset=0;
 for(let i=0;i<2;i++){
  assert.equal(bytes.readUInt32LE(offset),0x04034b50);assert.equal(bytes.readUInt16LE(offset+6)&8,0);
  const method=bytes.readUInt16LE(offset+8),compressed=bytes.readUInt32LE(offset+18),length=bytes.readUInt32LE(offset+22),nameLength=bytes.readUInt16LE(offset+26),extraLength=bytes.readUInt16LE(offset+28);
  assert.ok(compressed<1024&&length<1024);const name=bytes.subarray(offset+30,offset+30+nameLength).toString();const start=offset+30+nameLength+extraLength;const payload=bytes.subarray(start,start+compressed);assert.ok(method===0||method===8);
  const decoded=method===8?inflateRawSync(payload):payload;assert.equal(decoded.length,length);entries[name]=decoded.toString();offset=start+compressed;
 }
 assert.deepEqual(entries,{'README.txt':'Studio archive','note.txt':'A tiny exported note.'});
}

async function behavior(ui,id,{direct=false,page}={}){
 if(id==='mnjs-router'){
  await ui.getByRole('heading',{name:'Shop',exact:true}).waitFor();await ui.getByRole('button',{name:'Cart',exact:true}).click();await ui.getByRole('heading',{name:'Cart',exact:true}).waitFor();assert.equal(await ui.locator('#retired').textContent(),'1');
  await ui.getByRole('button',{name:'Shop',exact:true}).click();await ui.getByRole('heading',{name:'Shop',exact:true}).waitFor();assert.equal(await ui.locator('#retired').textContent(),'2');
  await ui.getByRole('button',{name:'Stop routing',exact:true}).click();await ui.getByText('Stopped',{exact:true}).waitFor();assert.equal(await ui.locator('#app h2').count(),0);
  await ui.getByRole('button',{name:'Cart',exact:true}).click();assert.equal(await ui.locator('#app h2').count(),0);await ui.getByRole('button',{name:'Start routing',exact:true}).click();await ui.getByRole('heading',{name:'Shop',exact:true}).waitFor();assert.equal(await ui.locator('#retired').textContent(),'3');
 }else if(id==='dompurify'){
  const content=ui.locator('.formatted-note');assert.equal(await content.locator('strong').textContent(),'project');assert.equal(await content.locator('em').textContent(),'description');
  await ui.locator('#format').selectOption('list');assert.deepEqual(await content.locator('li').allTextContents(),['Read the brief','Sketch an idea']);await ui.locator('#format').selectOption('heading');assert.equal(await content.locator('h3').count(),0);assert.equal(await content.locator('p').textContent(),'Draft paragraph.');
  const old=await content.elementHandle();await ui.locator('#destroy').click();assert.equal(await content.count(),0);await ui.locator('#format').selectOption('paragraph');assert.equal(await old.evaluate(e=>e.textContent),'Draft titleDraft paragraph.');await ui.locator('#mount').click();assert.equal(await content.locator('strong').textContent(),'project');
 }else{
  await ui.locator('input[name=title]').fill('Studio archive');await ui.locator('textarea').fill('A tiny exported note.');await ui.getByRole('button',{name:'Create ZIP'}).click();assert.match(await ui.locator('output').textContent(),/README.txt: Studio archive/);
  const owner=ui.locator('#owner form');const ledger=()=>owner.evaluate(e=>e.ownerDocument.defaultView.urlLedger.active.size);assert.equal(await ledger(),1);
  if(direct){const [download]=await Promise.all([page.waitForEvent('download'),ui.getByRole('link',{name:'Download ZIP'}).click()]);assert.equal(download.suggestedFilename(),'project.zip');checkOwnZip(await readFile(await download.path()));}
  else{assert.match(await ui.getByRole('link',{name:'Download ZIP'}).getAttribute('href'),/^blob:/);assert.match(await ui.locator('main').textContent(),/Open full-size example link/);}
  await ui.locator('input[name=title]').fill('Replacement');await ui.getByRole('button',{name:'Create ZIP'}).click();assert.equal(await ledger(),1);
  const old=await owner.elementHandle();await ui.locator('#destroy').click();assert.equal(await owner.count(),0);assert.equal(await old.evaluate(e=>e.ownerDocument.defaultView.urlLedger.active.size),0);
  await ui.locator('#mount').click();assert.equal(await owner.count(),1);
 }
}
export async function checkThreeDemos({browser,base}){
 const foreign=[],errors=[],bad=[],loads=[];
 const only=context=>context.route('**/*',ecosystemLocalRoute(base,foreign));
 const no=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});await only(no);
 try{
  const p=await no.newPage();
  for(const id of ids){
   const guide='/ecosystem/'+id+'/',run=guide+'run/';await p.goto(base+guide);assert.equal(await p.getByRole('button',{name:'Run example',exact:true}).count(),0);assert.equal(await p.locator('iframe').count(),0);
   await p.locator('.ecosystem-runnable-example details summary').click();
   for(const name of ['package.json','index.html','index.js','style.css']){
    const link=p.locator('.ecosystem-runnable-example details').getByRole('link',{name,exact:true});const href=await link.getAttribute('href');const bytes=await readFile(new URL('../../site'+href,import.meta.url));const res=await p.request.get(base+href);assert.ok(res.ok());assert.deepEqual(await res.body(),bytes);
    const [download]=await Promise.all([p.waitForEvent('download'),link.click()]);assert.equal(download.suggestedFilename(),name);assert.deepEqual(await readFile(await download.path()),bytes);
   }
   const licenses=await p.request.get(base+run+'licenses.txt');assert.ok(licenses.ok());assert.deepEqual(await licenses.body(),await readFile(new URL('../../site'+run+'licenses.txt',import.meta.url)));
   await p.getByRole('link',{name:'Open full-size example',exact:true}).click();await p.waitForURL('**'+run);assert.match(await p.locator('noscript').textContent(),/JavaScript/);
  }
 }finally{await no.close()}
 const context=await browser.newContext({viewport:{width:900,height:800},acceptDownloads:true});await only(context);
 await context.addInitScript(()=>{const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL),active=new Set();window.urlLedger={active};URL.createObjectURL=value=>{const url=create(value);active.add(url);return url;};URL.revokeObjectURL=url=>{revoke(url);active.delete(url);};});
 const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});p.on('request',r=>{if(r.url().includes('/run/'))loads.push(r.url())});
 try{
  for(const id of ids){
   const guide='/ecosystem/'+id+'/',run=guide+'run/',before=loads.length;await p.goto(base+guide);const button=p.getByRole('button',{name:'Run example',exact:true});await button.waitFor();assert.equal(await p.locator('iframe').count(),0);assert.equal(loads.length,before);
   await button.press('Enter');const iframe=p.locator('iframe');await iframe.waitFor();assert.equal(await iframe.getAttribute('src'),run);assert.match(await iframe.getAttribute('title'),/interactive example/);
   const frame=p.frameLocator('iframe');await behavior(frame,id);assert.equal(p.url(),base+guide);
   for(const width of [1440,390,320]){await p.setViewportSize({width,height:844});assert.ok(await p.locator('body').evaluate(e=>e.scrollWidth<=innerWidth));assert.ok(await frame.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),id+' iframe overflow '+width);}
   await p.getByRole('button',{name:'Close example',exact:true}).press('Enter');assert.equal(await iframe.count(),0);assert.ok(await button.evaluate(e=>document.activeElement===e));
   await button.press('Enter');await behavior(p.frameLocator('iframe'),id);await p.getByRole('button',{name:'Close example',exact:true}).click();assert.equal(await iframe.count(),0);
   await p.getByRole('link',{name:'Open full-size example',exact:true}).click();await p.waitForURL('**'+run);await behavior(p,id,{direct:true,page:p});assert.equal(p.url(),base+run);await p.setViewportSize({width:900,height:800});
   console.log('PASS',id,'actual guide direct+iframe, fresh reentry, cleanup, 320px responsive, exact downloads/notices, noJS',id==='fflate'?'actual direct ZIP readback; iframe preview only':'');
  }
  assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 }finally{await context.close()}
}
