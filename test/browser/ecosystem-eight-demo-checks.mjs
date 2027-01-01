import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ids=['marionette','mnjs-html','mnjs-data','mnjs-radio','mnjs-utils','rxjs','floating-ui','three-js'];

async function behavior(scope,id){
 const click=name=>scope.getByRole('button',{name,exact:true}).click();
 const shown=text=>scope.getByText(text,{exact:true}).waitFor();
 if(id==='marionette'){
  await shown('Books read: 0'); await click('Mark a book read'); await shown('Books read: 1'); await click('Take a break'); await shown('Views retired: 1'); await shown('Reading break'); await click('New reading list'); await shown('Books read: 0'); await click('Empty Region'); await shown('Views retired: 2');
 }else if(id==='mnjs-html'){
  const old=await scope.locator('[data-id=a]').elementHandle(); await scope.getByLabel('Draft',{exact:true}).check(); await click('Reverse list'); assert.deepEqual(await scope.locator('li').evaluateAll(els=>els.map(e=>e.dataset.id)),['c','b','a']); assert.ok(await old.evaluate(el=>el===document.querySelector('[data-id=a]'))); assert.ok(await scope.getByLabel('Draft',{exact:true}).isChecked()); await click('Remove first'); assert.equal(await scope.locator('[data-id=c]').count(),0); await click('Empty Region'); assert.equal(await old.evaluate(el=>el.isConnected),false); await click('New checklist'); assert.equal(await scope.locator('li').count(),3); assert.equal(await scope.getByLabel('Draft',{exact:true}).isChecked(),false);
 }else if(id==='mnjs-data'){
  await shown('Notebook — Unread'); await click('Toggle reading status'); await shown('Notebook — Read'); const old=await scope.locator('li').first().elementHandle(); await click('Add book'); await shown('Sketchbook 1 — Unread'); assert.ok(await old.evaluate(el=>el===document.querySelector('li'))); await click('Remove first book'); assert.equal(await old.evaluate(el=>el.isConnected),false); await click('Empty Region'); await click('Add book'); assert.equal(await scope.locator('li').count(),0); await click('Show list'); await shown('Sketchbook 2 — Unread'); assert.equal(await scope.locator('li').count(),2);
 }else if(id==='mnjs-radio'){
  await shown('Theme: Light'); await click('Change theme'); await shown('Theme: Dark'); const old=await scope.getByText('Theme: Dark',{exact:true}).elementHandle(); await click('Remove panel'); await click('Change theme'); assert.equal(await old.evaluate(el=>el.textContent),'Theme: Dark'); assert.equal(await old.evaluate(el=>el.isConnected),false); await click('Show panel'); await shown('Theme: Light'); await click('Change theme'); await shown('Theme: Dark');
 }else if(id==='mnjs-utils'){
  await shown('Panel: Draft'); await click('Change source'); await shown('Panel: Review'); await click('Disconnect panel'); await click('Change source'); await shown('Source: Draft'); await shown('Panel: Review'); await click('Reconnect panel'); await shown('Panel: Draft'); await click('Change source'); await shown('Panel: Review');
 }else if(id==='floating-ui'){
  const anchor=scope.getByRole('button',{name:'Shipping details',exact:true}), panel=scope.locator('.panel');await anchor.click();await shown('Position tracking active');await panel.waitFor();
  const position=async()=>panel.evaluate(el=>({left:el.style.left,top:el.style.top,y:el.getBoundingClientRect().y}));
  for(let i=0;i<40&&!(await position()).top;i++)await new Promise(r=>setTimeout(r,40));
  const before=await position();assert.ok(before.top);
  await scope.locator('.scroll').evaluate(el=>{el.scrollTop+=40;});
  for(let i=0;i<40&&(await position()).top===before.top;i++)await new Promise(r=>setTimeout(r,40));
  assert.notEqual((await position()).top,before.top);
  await anchor.press('Escape');assert.equal(await anchor.getAttribute('aria-expanded'),'false');assert.ok(await anchor.evaluate(el=>document.activeElement===el));assert.equal(await panel.isVisible(),false);
  await anchor.click();await shown('Position tracking active');await click('Destroy');assert.equal(await anchor.count(),0);await click('Mount');assert.equal(await anchor.getAttribute('aria-expanded'),'false');
 }else if(id==='three-js'){
  const canvas=scope.locator('canvas');await canvas.waitFor();const old=await canvas.elementHandle();
  const rotation=await canvas.evaluate(el=>el.ownerDocument.defaultView.demo.active.current.cube.rotation.y);assert.ok(await canvas.evaluate(el=>el.width>0));await click('Rotate cube');assert.notEqual(await canvas.evaluate(el=>el.ownerDocument.defaultView.demo.active.current.cube.rotation.y),rotation);
  await old.evaluate(el=>{const w=el.ownerDocument.defaultView;w.prior=w.demo.active;w.disposals=[];for(const key of ['geometry','material','renderer']){const c=w.prior.current;const dispose=c[key].dispose.bind(c[key]);c[key].dispose=()=>{w.disposals.push(key);return dispose()}}});
  await click('Unmount demo');assert.equal(await canvas.count(),0);assert.deepEqual(await old.evaluate(el=>({disposed:el.ownerDocument.defaultView.disposals,connected:el.isConnected,current:el.ownerDocument.defaultView.prior.current})),{disposed:['geometry','material','renderer'],connected:false,current:undefined});await click('Mount demo');await canvas.waitFor();assert.ok(await canvas.evaluate(el=>el.ownerDocument.defaultView.demo.active!==el.ownerDocument.defaultView.prior));
 }else{
  const input=scope.locator('#owner input'), out=scope.locator('#owner output');
  await out.getByText('Atlas, Birds, Clouds',{exact:true}).waitFor(); await input.fill('at'); await input.fill('cl'); await out.getByText('Clouds',{exact:true}).waitFor();const old=await out.elementHandle(); await input.fill('bi'); await scope.locator('#detach').click(); assert.equal(await input.count(),0); await new Promise(r=>setTimeout(r,220)); assert.equal(await old.evaluate(el=>el.textContent),'Clouds'); await scope.locator('#mount').click(); await out.getByText('Birds',{exact:true}).waitFor(); await scope.locator('#destroy').click(); assert.equal(await input.count(),0); await scope.locator('#mount').click(); await out.getByText('Atlas, Birds, Clouds',{exact:true}).waitFor();
 }
}
export async function checkEightDemos({browser,base}){
 const forbidden=[], errors=[], loads=[], failures=[];
 const local=context=>context.route('**/*',ecosystemLocalRoute(base,forbidden));
 const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});
 await local(noJS);
 try {
  const plain=await noJS.newPage();
  for(const id of ids){
   const guide='/ecosystem/'+id+'/',run=guide+'run/';
   await plain.goto(base+guide);assert.equal(await plain.getByRole('button',{name:'Run example',exact:true}).count(),0);assert.equal(await plain.locator('iframe').count(),0);
   await plain.locator('.ecosystem-runnable-example details summary').click();
   for(const name of ['package.json','index.html','index.js','style.css']){
    const link=plain.locator('.ecosystem-runnable-example details').getByRole('link',{name,exact:true});const href=await link.getAttribute('href');
    const bytes=await readFile(new URL('../../site'+href,import.meta.url));const res=await plain.request.get(base+href);assert.ok(res.ok());assert.deepEqual(await res.body(),bytes);
    const [download]=await Promise.all([plain.waitForEvent('download'),link.click()]);assert.equal(download.suggestedFilename(),name);assert.deepEqual(await readFile(await download.path()),bytes);
   }
   const notices=await plain.request.get(base+run+'licenses.txt');assert.ok(notices.ok());assert.deepEqual(await notices.body(),await readFile(new URL('../../site'+run+'licenses.txt',import.meta.url)));
   await plain.getByRole('link',{name:'Open full-size example',exact:true}).click();await plain.waitForURL('**'+run);assert.match(await plain.locator('noscript').textContent(),/JavaScript/i);
  }
 }finally{await noJS.close();}
 const context=await browser.newContext({viewport:{width:900,height:800}});
 await local(context);
 const live=await context.newPage();
 live.on('pageerror',e=>errors.push(e.message));live.on('console',m=>{if(m.type()==='error')errors.push(m.text())});live.on('request',r=>{if(r.url().includes('/run/'))loads.push(r.url())});live.on('response',r=>{if(r.status()>=400)failures.push(r.url())});
 try {
  for(const id of ids){
   const guide='/ecosystem/'+id+'/', run=guide+'run/';
   const old=loads.length;await live.goto(base+guide);
   const button=live.getByRole('button',{name:'Run example',exact:true});await button.waitFor();assert.equal(await live.locator('iframe').count(),0);assert.equal(loads.length,old);
   await button.press('Enter');const iframe=live.locator('iframe');await iframe.waitFor();assert.equal(await iframe.getAttribute('src'),run);assert.match(await iframe.getAttribute('title'),/interactive example/);
   const frame=live.frameLocator('iframe');await behavior(frame,id);
   for(const width of [1440,390,320]){await live.setViewportSize({width,height:844});assert.ok(await live.locator('body').evaluate(e=>e.scrollWidth<=innerWidth));assert.ok(await frame.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),id+' iframe overflow '+width);}
   const close=live.getByRole('button',{name:'Close example',exact:true});await close.press('Enter');assert.equal(await iframe.count(),0);assert.equal(await button.getAttribute('aria-expanded'),'false');assert.ok(await button.evaluate(el=>document.activeElement===el));
   await button.press('Enter');await behavior(live.frameLocator('iframe'),id);await live.getByRole('button',{name:'Close example',exact:true}).click();assert.equal(await iframe.count(),0);
   await live.getByRole('link',{name:'Open full-size example',exact:true}).click();await live.waitForURL('**'+run);await behavior(live,id);
   await live.setViewportSize({width:900,height:800});
   console.log('PASS',id,'guide lazy iframe, keyboard and fresh re-entry, direct actual interactions, 320px responsive, exact downloads and notices, noJS fallback');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(forbidden,[]);assert.deepEqual(failures,[]);
 }finally{await context.close()}
}
