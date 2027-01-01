import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ids=['spectrum-web-components','flowbite','tanstack-form','ajv'];
const shown=(ui,text)=>ui.getByText(text,{exact:true}).waitFor();
const click=(ui,name)=>ui.getByRole('button',{name,exact:true}).click();
const retire=async(ui,selector)=>{await ui.locator('#destroy').click();assert.equal(await ui.locator(selector).count(),0);await ui.locator('#mount').click();};
const retireStage=async(ui,selector)=>{await ui.locator('#unmount').click();await ui.waitForFunction(()=>window.demoProof.retired());assert.equal(await ui.locator(selector).count(),0);await ui.locator('#mount').click();};
async function exercise(ui,id,page){
 if(id==='spectrum-web-components'){
  const chapter=ui.locator('.chapter'),quote=ui.locator('.quote'),progress=ui.locator('progress'),reminder=ui.locator('sp-switch');
  await chapter.waitFor();await shown(ui,'0 of 2 complete');assert.equal(await progress.evaluate(e=>e.value),0);
  await chapter.click();await shown(ui,'1 of 2 complete');assert.equal(await progress.evaluate(e=>e.value),1);
  await quote.focus();await quote.press('Space');await shown(ui,'2 of 2 complete');assert.equal(await progress.evaluate(e=>e.value),2);
  await reminder.click();await shown(ui,'Reminders on');assert.equal(await progress.evaluate(e=>e.value),2);
  await chapter.click();await shown(ui,'1 of 2 complete');assert.equal(await progress.evaluate(e=>e.value),1);
  const old=await progress.elementHandle();await ui.locator('#destroy').click();assert.equal(await ui.locator('sp-switch, sp-checkbox, progress').count(),0);assert.equal(await old.evaluate(e=>e.isConnected),false);
  await ui.locator('#mount').click();await shown(ui,'Reminders off');await shown(ui,'0 of 2 complete');assert.equal(await progress.evaluate(e=>e.value),0);
  await reminder.click();await shown(ui,'Reminders on');assert.equal(await progress.evaluate(e=>e.value),0);
 }
 else if(id==='flowbite'){
  const control=ui.locator('.details-toggle'),panel=ui.locator('.details-panel'),trigger=ui.locator('.time-toggle'),options=ui.locator('.time-options');
  await control.waitFor();assert.equal(await control.getAttribute('aria-expanded'),'false');await control.press('Enter');assert.equal(await control.getAttribute('aria-expanded'),'true');assert.ok(await panel.isVisible());
  await trigger.press('Enter');await options.waitFor();assert.equal(await trigger.getAttribute('aria-expanded'),'true');
  await trigger.press('Tab');assert.equal(await ui.evaluate(()=>document.activeElement.textContent),'10 am – noon');
  await page.keyboard.press('Tab');await page.keyboard.press('Enter');await ui.getByText('Noon – 2 pm',{exact:true}).first().waitFor();
  assert.equal(await ui.locator('.pickup-time').textContent(),'Noon – 2 pm');assert.equal(await trigger.getAttribute('aria-expanded'),'false');assert.ok(await trigger.evaluate(e=>document.activeElement===e));assert.ok(await options.isHidden());
  await trigger.click();await options.waitFor();await page.keyboard.press('Escape');assert.ok(await options.isHidden());assert.equal(await trigger.getAttribute('aria-expanded'),'false');
  await trigger.click();await options.waitFor();await ui.locator('h1').click();assert.ok(await options.isHidden());
  await trigger.click();await options.waitFor();const owned=await ui.evaluate(()=>{const i=window.FlowbiteInstances;return [Object.keys(i.getInstances('Collapse')),Object.keys(i.getInstances('Dropdown'))]});assert.deepEqual(owned.map(a=>a.length),[1,1]);
  const oldTrigger=await trigger.elementHandle();await ui.locator('#destroy').click();assert.equal(await control.count(),0);
  assert.deepEqual(await ui.evaluate(()=>{const i=window.FlowbiteInstances;return [Object.keys(i.getInstances('Collapse')),Object.keys(i.getInstances('Dropdown'))]}),[[],[]]);
  assert.equal(await oldTrigger.evaluate(e=>e.getAttribute('aria-expanded')),'false');await oldTrigger.evaluate(e=>e.click());assert.equal(await oldTrigger.evaluate(e=>e.getAttribute('aria-expanded')),'false');
  await ui.locator('#mount').click();assert.equal(await control.getAttribute('aria-expanded'),'false');assert.equal(await panel.isVisible(),false);assert.equal(await ui.locator('.pickup-time').textContent(),'10 am – noon');
  const fresh=await ui.evaluate(()=>{const i=window.FlowbiteInstances;return [Object.keys(i.getInstances('Collapse')),Object.keys(i.getInstances('Dropdown'))]});assert.deepEqual(fresh.map(a=>a.length),[1,1]);assert.notDeepEqual(fresh,owned);
  await trigger.click();await options.waitFor();await ui.getByRole('button',{name:'2 pm – 4 pm',exact:true}).click();assert.equal(await ui.locator('.pickup-time').textContent(),'2 pm – 4 pm');assert.ok(await options.isHidden());
 }
 else if(id==='tanstack-form'){await click(ui,'Save');await shown(ui,'Enter a title');const input=ui.getByRole('textbox',{name:'Title'});await input.fill('Moon');await input.press('Enter');await shown(ui,'Saved: Moon');await retireStage(ui,'#stage input');assert.equal(await input.inputValue(),'');}
 else if(id==='ajv'){await click(ui,'Check');await shown(ui,'Valid preferences');const input=ui.getByRole('textbox',{name:'Preferences'});await input.fill('{"theme":"orange","compact":false}');await click(ui,'Check');await ui.getByText(/must be equal to one of the allowed values/).waitFor();await input.fill('{');await click(ui,'Check');await shown(ui,'Enter valid JSON');await retireStage(ui,'#stage textarea');assert.match(await input.inputValue(),/dark/);}
 else throw Error('unknown demo '+id);
}
export async function checkWave4Demos({browser,base,selected=ids}){
 const foreign=[],errors=[],bad=[],overflows=[],fixtureFailures=[];
 const local=context=>context.route('**/*',ecosystemLocalRoute(base,foreign));
 const no=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});await local(no);
 try {
  const p=await no.newPage();
  for(const id of selected){
   const guide='/ecosystem/'+id+'/', run=guide+'run/';await p.goto(base+guide);assert.equal(await p.getByRole('button',{name:'Run example',exact:true}).count(),0);assert.equal(await p.locator('iframe').count(),0);
   await p.locator('.ecosystem-runnable-example details summary').click();
   for(const name of ['package.json','index.html','index.js','style.css',...(id==='ajv'?['generate.mjs','validate.js']:[])]){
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
}
