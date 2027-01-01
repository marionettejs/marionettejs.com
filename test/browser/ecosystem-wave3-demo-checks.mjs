import {checkOpenLayersLifecycleProofs} from './fixtures/openlayers/run.mjs';
import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ids=['tiptap','openlayers','pragmatic-drag-and-drop'];
 async function exercise(frame,id,page){
 const selector=id==='tiptap'?'#stage .tiptap':id==='openlayers'?'#stage .map':'#stage .inbox';
 const click=name=>frame.getByRole('button',{name,exact:true}).click({timeout:4000});
 const text=name=>frame.getByText(name,{exact:true}).waitFor({timeout:4000});
 await frame.locator(selector).first().waitFor({timeout:6000});
 if(id==='tiptap'){
  const editor=frame.locator('#stage .tiptap');await editor.click();await editor.press('Control+a');assert.equal(await frame.evaluate(()=>getSelection()?.toString()),'Make useful things.');await click('Bold');
  await frame.locator('#stage strong').filter({hasText:'Make useful things.'}).waitFor({timeout:5000});await frame.waitForFunction(()=>JSON.stringify(window.demoProof.state()?.document).includes('bold'));
 }else if(id==='openlayers'){
  await text('Outside the picnic area · 0°, 0°');await frame.locator('#stage canvas').first().waitFor();
  await frame.getByRole('button',{name:'+',exact:true}).click();await click('Fit features');
  await click('Move point');await text('Inside the picnic area · 0.012°, 0.009°');
  await frame.waitForFunction(()=>[...document.querySelectorAll('#stage canvas')].some(c=>c.width&&c.height&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)));

 }else{
  await text('Draft in Inbox');await frame.locator('.handle').dragTo(frame.locator('.done'));await text('Draft in Done');
  await frame.waitForFunction(()=>window.demoProof.state()?.done&&!window.demoProof.state().cleanup);
  await click('Move to Inbox');await text('Draft in Inbox');
  await frame.getByRole('button',{name:'Move to Done',exact:true}).focus();await frame.getByRole('button',{name:'Move to Done',exact:true}).press('Enter');await text('Draft in Done');
 }
 await click('Unmount demo');if(id!=='openlayers')await frame.waitForFunction(()=>window.demoProof.retired());assert.equal(await frame.locator(selector).count(),0);
 await click('Mount demo');await frame.locator(selector).first().waitFor();if(id!=='openlayers')await frame.waitForFunction(()=>window.demoProof.active!==window.demoProof.prior);
 if(id==='tiptap')await frame.locator('#stage strong').filter({hasText:'Make useful things.'}).waitFor({timeout:5000});
 else if(id==='openlayers')await text('Inside the picnic area · 0.012°, 0.009°');
 else await text('Draft in Inbox');
 assert.deepEqual(await frame.evaluate(()=>window.__violations||[]),[]);
 }
export async function checkWave3Demos({browser,base,selected=ids}){
 const foreign=[],errors=[],bad=[],overflows=[],fixtureFailures=[];
 const local=context=>context.route('**/*',ecosystemLocalRoute(base,foreign));
 const no=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});await local(no);
 try {
  const p=await no.newPage();
  for(const id of selected){
   const guide='/ecosystem/'+id+'/', run=guide+'run/';await p.goto(base+guide);assert.equal(await p.getByRole('button',{name:'Run example',exact:true}).count(),0);assert.equal(await p.locator('iframe').count(),0);
   await p.locator('.ecosystem-runnable-example details summary').click();
   for(const name of ['package.json','index.html','index.js','style.css']){
    const link=p.locator('.ecosystem-runnable-example details').getByRole('link',{name,exact:true});const href=await link.getAttribute('href');const bytes=await readFile(new URL('../../site'+href,import.meta.url));const res=await p.request.get(base+href);assert.ok(res.ok());assert.deepEqual(await res.body(),bytes);
    const [download]=await Promise.all([p.waitForEvent('download'),link.click()]);assert.equal(download.suggestedFilename(),name);assert.deepEqual(await readFile(await download.path()),bytes);
   }
   const notices=await p.request.get(base+run+'licenses.txt');assert.ok(notices.ok());assert.deepEqual(await notices.body(),await readFile(new URL('../../site'+run+'licenses.txt',import.meta.url)));await p.getByRole('link',{name:'Open full-size example',exact:true}).click();await p.waitForURL('**'+run);assert.match(await p.locator('noscript').textContent(),/JavaScript/i);
  }
 }finally{await no.close();}
 for(const id of selected){
  const context=await browser.newContext({viewport:{width:900,height:800},acceptDownloads:true});await local(context);const p=await context.newPage(),loads=[];
  p.on('pageerror',e=>errors.push([id,e.message]));p.on('console',m=>{if(m.type()==='error')errors.push([id,m.text()])});p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});p.on('request',r=>{if(r.url().includes('/run/'))loads.push(r.url())});
  try{
   const guide='/ecosystem/'+id+'/',run=guide+'run/';await p.goto(base+guide);const button=p.getByRole('button',{name:'Run example',exact:true});await button.waitFor();assert.equal(await p.locator('iframe').count(),0);assert.equal(loads.length,0);
   await button.press('Enter');const iframe=p.locator('iframe');await iframe.waitFor();assert.equal(await iframe.getAttribute('src'),run);assert.match(await iframe.getAttribute('title'),/interactive example/);
   const frame=await(await iframe.elementHandle()).contentFrame();await exercise(frame,id,p);assert.equal(p.url(),base+guide);
   for(const width of [1440,390,320]){
    await p.setViewportSize({width,height:844});assert.ok(await p.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),id+' outer overflow '+width);
    const rect=await iframe.boundingBox();assert.ok(rect.width>0&&rect.x>=0&&rect.x+rect.width<=width+1,id+' iframe geometry '+width);
    const inner=await frame.locator('body').evaluate(e=>({scroll:e.scrollWidth,width:innerWidth}));
    if(inner.scroll>inner.width+1){const offenders=await frame.locator('body').evaluate(e=>[...e.querySelectorAll('*')].filter(n=>n.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(n=>({tag:n.tagName,cls:String(n.className).slice(0,120),right:n.getBoundingClientRect().right,text:n.textContent.slice(0,70)})));overflows.push({id,width,inner,offenders});console.log('OVERFLOW',JSON.stringify(overflows.at(-1)));}
   }
   await p.getByRole('button',{name:'Close example',exact:true}).press('Enter');assert.equal(await iframe.count(),0);assert.ok(await button.evaluate(e=>document.activeElement===e));
   await button.press('Enter');const reopened=await(await p.locator('iframe').elementHandle()).contentFrame();await reopened.waitForLoadState();await reopened.locator('h1').waitFor();await p.getByRole('button',{name:'Close example',exact:true}).click();assert.equal(await iframe.count(),0);
   await p.setViewportSize({width:390,height:844});await p.getByRole('link',{name:'Open full-size example',exact:true}).click();await p.waitForURL('**'+run);await exercise(p.mainFrame(),id,p);
   assert.ok(await p.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),id+' direct overflow');
   console.log('PASS',id,'actual guide lazy iframe/direct interaction, lifecycle, close/reopen, 320px responsive, exact source downloads and notices, noJS');
  }catch(e){fixtureFailures.push({id,error:e.message});console.log('FAIL',id,e.message);}finally{await context.close();}
 }
 assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.deepEqual(fixtureFailures,[]);assert.deepEqual(overflows,[]);
 if(selected.includes('openlayers'))await checkOpenLayersLifecycleProofs({browser,base});
}
