import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { recipes } from '../../content/ecosystem-recipes.mjs';

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const until=async(fn,label)=>{for(let i=0;i<100;i++){if(await fn())return;await sleep(40);}throw Error('Timed out '+label)};
const routes={zag:'/ecosystem/zag/run/',virtual:'/ecosystem/tanstack-virtual/run/'};
export async function checkRunnableExamples({browser,base,screenshotDir='output/playwright'}){
 await mkdir(screenshotDir,{recursive:true});
 const forbidden=[];
 const routeLocal=context=>context.route('**/*',ecosystemLocalRoute(base,forbidden));
 const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});
 await routeLocal(noJS);
 try{
  const page=await noJS.newPage();
  for(const [id,run] of Object.entries(routes)){
   const recipe=recipes.find(r=>r.id===id);
   await page.goto(base+recipe.detailUrl);
   const launch=page.getByRole('link',{name:'Open full-size example',exact:true});
   assert.equal(await launch.getAttribute('href'),run);
   assert.equal(await page.getByRole('button',{name:'Run example',exact:true}).count(),0);
   assert.equal(await page.locator('iframe').count(),0);
   assert.equal(await page.locator('form.ecosystem-stackblitz-form').count(),0);
   await page.locator('.ecosystem-runnable-example details summary').click();
   const helper=id==='zag'?'zag-port.js':'virtual-controller.js';
   const paths={'package.json':'examples/'+id+'/package.json.txt','index.html':'examples/'+id+'/index.html.txt','index.js':'examples/'+id+'/index.js.txt','style.css':'examples/style.css.txt',[helper]:'source/'+helper+'.txt'};
   for(const [name,path] of Object.entries(paths)){
    const response=await page.request.get(base+'/ecosystem/recipes/'+path);assert.ok(response.ok());
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('.ecosystem-runnable-example details').getByRole('link',{name,exact:true}).click()]);
    assert.equal(download.suggestedFilename(),name);assert.deepEqual(await readFile(await download.path()),await response.body());
   }
   await launch.click();await page.waitForURL('**'+run);
   assert.ok(await page.getByRole('heading',{level:1}).isVisible());
   assert.match(await page.locator('noscript').textContent(),/Enable JavaScript to interact with this demo/);
   assert.ok(await page.locator('noscript').isVisible(),'visible no-script instruction');
   const notices=await page.request.get(base+run+'licenses.txt');assert.ok(notices.ok());assert.match(await notices.text(),/Bundled dependency licenses/);
   assert.equal(await page.getByRole('link',{name:'Back to the guide'}).getAttribute('href'),recipe.detailUrl);
  }
 }finally{await noJS.close()}
 const context=await browser.newContext({viewport:{width:900,height:700}});
 await routeLocal(context);
 const live=await context.newPage();
 const errors=[];live.on('pageerror',error=>errors.push(error.message));
 await live.addInitScript(()=>{window.cspViolations=[];window.addEventListener('securitypolicyviolation',event=>window.cspViolations.push(event.violatedDirective));});
 try{
 await live.addInitScript(()=>{
  const adds=EventTarget.prototype.addEventListener,removes=EventTarget.prototype.removeEventListener;
  const records=[];const observers=[];
  EventTarget.prototype.addEventListener=function(type,fn,opts){
   if(fn){const capture=typeof opts==='boolean'?opts:!!opts?.capture;
   if(!records.some(r=>r.active&&r.target===this&&r.type===type&&r.fn===fn&&r.capture===capture))records.push({target:this,type,fn,capture,signal:opts?.signal,once:opts?.once,active:true});}
   return adds.call(this,type,fn,opts);
  };
  EventTarget.prototype.removeEventListener=function(type,fn,opts){
   const capture=typeof opts==='boolean'?opts:!!opts?.capture;
   for(const r of records)if(r.target===this&&r.type===type&&r.fn===fn&&r.capture===capture)r.active=false;
   return removes.call(this,type,fn,opts);
  };
  const RO=ResizeObserver; window.ResizeObserver=class extends RO{
   constructor(fn){super(fn);this.targets=new Set();observers.push(this);}
   observe(t,o){this.targets.add(t);return super.observe(t,o);}
   unobserve(t){this.targets.delete(t);return super.unobserve(t);}
   disconnect(){this.targets.clear();return super.disconnect();}
  };
  window.probe={records,observers,listeners(nodes){return records.filter(r=>r.active&&!r.signal?.aborted&&!r.once&&nodes.includes(r.target)).length;},observed(nodes){return observers.flatMap(o=>[...o.targets]).filter(t=>nodes.includes(t)).length;}};
 });
 // Both guides remain inert on load; click creates only the trusted local iframe.
 const loads=[];
 live.on('request',request=>{if(new URL(request.url()).pathname.includes('/run/'))loads.push(request.url());});
 for(const [id,run] of Object.entries(routes)){
  const recipe=recipes.find(r=>r.id===id);
  const before=loads.length;
  await live.goto(base+recipe.detailUrl);
  const button=live.getByRole('button',{name:'Run example',exact:true});
  await button.waitFor();assert.equal(await live.locator('iframe').count(),0);assert.equal(loads.length,before);
  await button.focus();await button.press('Enter');
  const iframe=live.locator('iframe');
  await iframe.waitFor();
  assert.equal(await iframe.getAttribute('src'),run);
  assert.match(await iframe.getAttribute('title'),/interactive example/);
  assert.equal(await live.getByRole('button',{name:'Close example',exact:true}).getAttribute('aria-expanded'),'true');
  const frame=live.frameLocator('iframe');
  if(id==='zag'){
   const input=frame.getByRole('combobox');await input.waitFor();await input.fill('bet');
   await frame.getByRole('option',{name:'Beta',exact:true}).click();
   assert.equal(await frame.locator('[data-selected]').textContent(),'Beta');
   await frame.locator('#destroy').click();assert.equal(await frame.getByRole('combobox').count(),0);
   await frame.locator('#mount').click();await frame.getByRole('combobox').waitFor();assert.equal(await frame.locator('[data-selected]').textContent(),'None');
  }else{
   await frame.locator('[data-row-id="row-0"]').waitFor();await frame.locator('[data-row-id="row-0"] [data-toggle]').click();
   await until(async()=>await frame.locator('[data-row-id="row-0"] [data-toggle]').getAttribute('aria-expanded')==='true','iframe row expand');
   await frame.locator('#shorten').click();await until(async()=>await frame.getByText(/Rendered rows:.*of 12/).isVisible(),'iframe shortened');
   await frame.locator('#reset').click();await until(async()=>await frame.getByText(/Rendered rows:.*of 320/).isVisible(),'iframe rows reset');
   assert.equal(await frame.locator('[data-row-id="row-0"] [data-toggle]').getAttribute('aria-expanded'),'true','reset rows preserves current expanded state');
   await frame.locator('#destroy').click();assert.equal(await frame.locator('#viewport').count(),0);
   await frame.locator('#mount').click();await frame.locator('[data-row-id="row-0"]').waitFor();
  }
  for(const width of [1440,762,390,320]){
   await live.setViewportSize({width,height:844});
   assert.ok(await live.locator('body').evaluate(e=>e.scrollWidth<=innerWidth));
   const frameRect=await iframe.boundingBox();assert.ok(frameRect.width>0&&frameRect.x>=0&&frameRect.x+frameRect.width<=width+1);
   assert.ok(frameRect.height>=440);
   assert.ok(await frame.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),id+' embedded overflow '+width);
   if([1440,390].includes(width)){await iframe.scrollIntoViewIfNeeded();await live.screenshot({path:screenshotDir+'/inline-run-'+id+'-'+width+'.png'});}
  }
  const close=live.getByRole('button',{name:'Close example',exact:true});await close.focus();
  const detached=live.waitForEvent('framedetached');await close.press('Enter');await detached;
  assert.equal(await iframe.count(),0);assert.equal(await button.getAttribute('aria-expanded'),'false');assert.ok(await button.evaluate(e=>document.activeElement===e));
  await button.click();await iframe.waitFor();
  if(id==='zag'){await frame.getByRole('combobox').waitFor();assert.equal(await frame.locator('[data-selected]').textContent(),'None');}
  else{await frame.locator('[data-row-id="row-0"]').waitFor();assert.equal(await frame.locator('[data-row-id="row-0"] [data-toggle]').getAttribute('aria-expanded'),'false');}
  assert.ok(await live.getByRole('link',{name:'Open full-size example'}).isVisible());
  const direct=live.getByRole('link',{name:'Open full-size example'});await direct.click();await live.waitForURL('**'+run);assert.equal(await live.locator('iframe').count(),0);
 }
 console.log('PASS inline same-origin examples: no load before click, keyboard activation, titles, actual interactions, reset/destroy/mount, responsive frame, close detaches/focus restored/fresh reopen, direct full-size.');
 await live.goto(base+'/ecosystem/zag/run/');
 const input=live.getByRole('combobox');
 await input.waitFor();
 await input.click();await live.getByRole('option',{name:'Alpha',exact:true}).waitFor();
 assert.equal(await live.getByRole('option',{name:'Blocked'}).getAttribute('aria-disabled'),'true');
 assert.equal(await live.getByRole('option',{name:'<b>Literal</b>',exact:true}).locator('b').count(),0);
 await input.fill('bet');
 await live.getByRole('option',{name:'Beta',exact:true}).waitFor();
 await until(async()=>await live.getByRole('option').count()===1,'filtered options');
 await input.press('ArrowDown'); await input.press('Enter');
 await until(async()=>await live.locator('[data-selected]').textContent()==='Beta','selection');
 const zagBefore=await live.evaluate(()=>{window.oldNodes=[...document.querySelectorAll('#owner *')];return probe.listeners(oldNodes)});
 assert.ok(zagBefore>0,'actual element listeners registered');
 await live.locator('#destroy').click();
 assert.equal(await live.locator('#owner input').count(),0);
 const zagAfter=await live.evaluate(()=>probe.listeners(oldNodes));
 assert.equal(zagAfter,0,'old owned listeners removed');
 await live.locator('#mount').click();await live.getByRole('combobox').waitFor();
 await live.evaluate(()=>{oldNodes.forEach(n=>{n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new MouseEvent('click',{bubbles:true}));})});
 assert.equal(await live.locator('[data-selected]').textContent(),'None');
 await live.getByRole('combobox').click();await live.getByRole('option',{name:'Alpha',exact:true}).click();
 await until(async()=>await live.locator('[data-selected]').textContent()==='Alpha','pointer selection after remount');
 console.log('PASS Zag built example: keyboard filter+selection, disabled/literal, pointer remount, old node stimuli; owner listeners '+zagBefore+' -> '+zagAfter);

 await live.goto(base+'/ecosystem/tanstack-virtual/run/');
 await until(async()=>await live.locator('[data-row-id]').count()>0,'initial virtual rows');
 const initial=await live.locator('[data-row-id]').count();assert.ok(initial<320);
 const row=live.locator('[data-row-id="row-0"]');await row.waitFor();
 await row.locator('[data-toggle]').click();
 await until(async()=>await row.locator('[data-toggle]').getAttribute('aria-expanded')==='true','expanded');
 await until(async()=>await row.evaluate(e=>e.getBoundingClientRect().height)>80,'measured row');
 await live.locator('#viewport').evaluate(e=>e.scrollTop=3000);
 await until(async()=>Number((await live.locator('[data-row-id]').first().textContent()).match(/Row\s+(\d+)/)?.[1])>20,'scrolled visible rows');
 await live.locator('#reverse').click();
 await until(async()=>Number((await live.locator('[data-row-id]').first().textContent()).match(/Row\s+(\d+)/)?.[1])>100,'reverse reordered rows');
 await live.locator('#shorten').click(); await until(async()=>await live.getByText(/Rendered rows:.*of 12/).isVisible(),'shortened');
 assert.ok(await live.locator('[data-row-id]').count()<=12);
 await live.locator('#reset').click(); await until(async()=>await live.getByText(/Rendered rows:.*of 320/).isVisible(),'reset');
 const before=await live.evaluate(()=>{window.oldNodes=[...document.querySelectorAll('#owner *')];return {resize:probe.observed(oldNodes),listeners:probe.listeners(oldNodes)}});
 assert.ok(before.resize>0,'actual owned observers');
 await live.locator('#destroy').click();assert.equal(await live.locator('#viewport').count(),0);
 const after=await live.evaluate(()=>({resize:probe.observed(oldNodes),listeners:probe.listeners(oldNodes)}));
 assert.equal(after.resize,0,'old ResizeObserver targets released');assert.equal(after.listeners,0,'old owner listeners released');
 await live.locator('#mount').click();await until(async()=>await live.locator('[data-row-id="row-0"]').count()===1,'remounted');
 assert.equal(await live.locator('[data-row-id="row-0"] [data-toggle]').getAttribute('aria-expanded'),'false');
 await live.evaluate(()=>oldNodes.forEach(n=>n.dispatchEvent(new Event('scroll',{bubbles:false}))));
 await live.locator('#destroy').click();
 assert.equal(await live.locator('[data-row-id]').count(),0);
 console.log('PASS Virtual built example: '+initial+'/320 initial, expansion, scroll, reverse, shrink/reset, owner observer and listener teardown '+JSON.stringify(before)+' -> '+JSON.stringify(after)+', fresh remount');

 for(const [id,run] of Object.entries(routes)){
  await live.goto(base+run);
  await until(async()=>id==='zag'?await live.getByRole('combobox').count()===1:await live.locator('[data-row-id]').count()>0,'fresh demo is immediately interactive');
  assert.deepEqual(await live.evaluate(()=>window.cspViolations),[]);
  for(const width of [1440,762,390,320]){
   await live.setViewportSize({width,height:844});
   assert.ok(await live.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),id+' overflow at '+width);
   if([1440,390].includes(width))await live.screenshot({path:screenshotDir+'/local-run-'+id+'-'+width+'.png'});
  }
  const html=await live.content();
  assert.match(html,/connect-src 'none'|connect-src &#39;none&#39;/);
  assert.equal(await live.locator('script[src^="http"]').count(),0);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(forbidden,[]);
 console.log('PASS two first-party static Run examples: fresh local/no-JS links and 10 exact downloads; actual interactions and cleanup; responsive and no external network/CSP violations.');
 }finally{await context.close()}
}
