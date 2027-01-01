import { checkUppyLocal } from './ecosystem-uppy-local-checks.mjs';
import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ids=['ui5-web-components','mnjs-adapters','mnjs-formkit','ky','yjs','apollo-client','fullcalendar','cropper-js','uppy','axe-core','web-vitals','pdf-js'];
const shown=(ui,text)=>ui.getByText(text,{exact:true}).waitFor();
const click=(ui,name)=>ui.getByRole('button',{name,exact:true}).click();
const retire=async(ui,selector)=>{await ui.locator('#destroy').click();assert.equal(await ui.locator(selector).count(),0);await ui.locator('#mount').click();};
const readableCalendarLabels=ui=>ui.waitForFunction(()=>{
 const labels=[...document.querySelectorAll('.demo-event-title')];
 return labels.length===2&&labels.every(el=>{
  const bounds=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);
  return el.clientWidth>0&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1&&[...range.getClientRects()].every(r=>r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1);
 });
});
const retireStage=async(ui,selector)=>{await ui.locator('#unmount').click();await ui.waitForFunction(()=>window.demoProof.retired());assert.equal(await ui.locator(selector).count(),0);await ui.locator('#mount').click();};
async function exercise(ui,id,page){
 if(id==='ui5-web-components'){
  const cb=ui.locator('ui5-checkbox'),select=ui.locator('ui5-select'),confirm=ui.locator('ui5-button');
  await cb.waitFor();assert.equal(await select.evaluate(e=>e.value),'garden');assert.ok(await confirm.evaluate(e=>e.disabled));
  if(await page.locator('iframe').count())await page.locator('iframe').scrollIntoViewIfNeeded();const combo=ui.getByRole('combobox',{name:'Picnic destination'});await combo.focus();await combo.press('ArrowDown');await ui.waitForFunction(()=>document.querySelector('ui5-select').value==='river');await combo.click();await ui.getByRole('option',{name:'Library',exact:true}).click();await ui.waitForFunction(()=>document.querySelector('ui5-select').value==='library');await combo.click();await ui.getByRole('option',{name:'River',exact:true}).click();await ui.waitForFunction(()=>document.querySelector('ui5-select').value==='river');
  assert.ok(await confirm.evaluate(e=>e.disabled));await cb.click();await shown(ui,'Cookie packed');assert.equal(await confirm.evaluate(e=>e.disabled),false);
  await confirm.click();await shown(ui,'River picnic plan confirmed.');await cb.click();await shown(ui,'Cookie still on the counter');assert.ok(await confirm.evaluate(e=>e.disabled));
  await ui.locator('#destroy').click();assert.equal(await ui.locator('ui5-checkbox,ui5-select,ui5-button').count(),0);await ui.locator('#mount').click();await shown(ui,'Cookie still on the counter');assert.equal(await select.evaluate(e=>e.value),'garden');
 }
 else if(id==='mnjs-adapters'){await ui.locator('#rename').click();await ui.waitForFunction(()=>[...document.querySelectorAll('output')].every(e=>e.textContent==='Lunch approved'));await ui.locator('#destroy').click();assert.equal(await ui.locator('#owner output').count(),0);await ui.locator('#rename').click();assert.equal(await ui.locator('#mirror output').textContent(),'Lunch proposed');await ui.locator('#mount').click();assert.equal(await ui.locator('#owner output').textContent(),'Lunch proposed');}
 else if(id==='mnjs-formkit'){const input=ui.getByRole('textbox',{name:'Mission name'});await input.waitFor();await click(ui,'Save mission');await ui.getByText(/required/i).first().waitFor();await input.fill('Moon');await click(ui,'Save mission');await shown(ui,'Mission saved: Moon');await retire(ui,'#owner input');assert.equal(await input.inputValue(),'');}
 else if(id==='ky'){await shown(ui,'Studio');await ui.locator('#studio').click();await ui.waitForFunction(()=>window.demoProof.state.requests>=2);await ui.locator('#workshop').click();await shown(ui,'Workshop');await ui.waitForFunction(()=>window.demoProof.state.canceled>=1);await retireStage(ui,'#stage h2');await shown(ui,'Studio');}
 else if(id==='yjs'){await click(ui.locator('#left'),'Compact');await ui.waitForFunction(()=>[...document.querySelectorAll('output')].every(e=>e.textContent==='compact'));await click(ui.locator('#right'),'Comfortable');await ui.waitForFunction(()=>[...document.querySelectorAll('output')].every(e=>e.textContent==='comfortable'));await retireStage(ui,'#left output');await ui.waitForFunction(()=>document.querySelector('#left output')?.textContent==='comfortable');}
 else if(id==='apollo-client'){await shown(ui,'Sketchbook');await ui.locator('#workshop').click();await shown(ui,'Woodwork');await ui.waitForFunction(()=>window.demoProof.previousReleased());await retireStage(ui,'#stage li');await shown(ui,'Sketchbook');}
 else if(id==='fullcalendar'){await ui.waitForFunction(()=>window.demoProof?.state()?.includes('Gallery opening'));await ui.locator('#action').click();await ui.waitForFunction(()=>window.demoProof.state()?.includes('Rehearsal'));await retireStage(ui,'.calendar');await ui.waitForFunction(()=>window.demoProof.state()?.includes('Rehearsal'));await readableCalendarLabels(ui);}
 else if(id==='cropper-js'){await ui.locator('cropper-selection').waitFor();await ui.waitForFunction(()=>document.querySelector('cropper-selection').width>0);const selection=ui.locator('cropper-selection');const before=await selection.evaluate(e=>({x:e.x,width:e.width}));await ui.getByRole('button',{name:'Move right',exact:true}).press('Enter');assert.equal(await selection.evaluate(e=>e.x),before.x+10);await ui.getByRole('button',{name:'Grow frame',exact:true}).press('Enter');assert.ok(await selection.evaluate(e=>e.width)>before.width);await click(ui,'Preview crop');await ui.waitForFunction(()=>window.demoProof.state()?.width>0&&window.demoProof.state()?.height>0);await retireStage(ui,'cropper-selection');await ui.locator('cropper-selection').waitFor();}
 else if(id==='uppy'){await checkUppyLocal(ui,page);}
 else if(id==='axe-core'){await click(ui,'Check label');await shown(ui,'Label rule: 1 violation');await click(ui,'Add label');await click(ui,'Check label');await shown(ui,'Label rule: no violations');await retire(ui,'#sample-field');await shown(ui,'Not checked');}
 else if(id==='web-vitals'){await ui.locator('#owner output').waitFor();assert.match(await ui.locator('#owner output').textContent(),/LCP/);await retire(ui,'#owner output');assert.match(await ui.locator('#owner output').textContent(),/LCP/);}
 else if(id==='pdf-js'){await shown(ui,'Page 1 of 2');await ui.locator('.next').click();await shown(ui,'Page 2 of 2');assert.ok(await ui.locator('canvas').evaluate(e=>e.width>0&&e.height>0));await retire(ui,'#owner canvas');await shown(ui,'Page 1 of 2');}
 else throw Error('unknown demo '+id);
}
export async function checkWave12Demos({browser,base,selected=ids}){
 const foreign=[],errors=[],bad=[],overflows=[],fixtureFailures=[];
 const local=context=>context.route('**/*',ecosystemLocalRoute(base,foreign));
 const no=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});await local(no);
 try {
  const p=await no.newPage();
  for(const id of selected){
   const guide='/ecosystem/'+id+'/', run=guide+'run/';await p.goto(base+guide);assert.equal(await p.getByRole('button',{name:'Run example',exact:true}).count(),0);assert.equal(await p.locator('iframe').count(),0);
   await p.locator('.ecosystem-runnable-example details summary').click();
   for(const name of ['package.json','index.html','index.js','style.css',...(id==='cropper-js'?['sample.svg']:[])]){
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
    if(id==='fullcalendar')await readableCalendarLabels(frame);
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
}
