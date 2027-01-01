import {checkQuillLifecycleProofs,formatDraft} from './fixtures/quill/run.mjs';
import { checkXStateWorkflow } from './ecosystem-workflow-gridstack-checks.mjs';
import { checkBootstrapShowcase } from './ecosystem-component-showcase-checks.mjs';
import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import { checkChartJsLifecycleProof } from './fixtures/chart-js/run.mjs';
import { checkEChartsD3LifecycleProofs } from './fixtures/echarts-d3/run.mjs';
const ids=['xstate','zustand-vanilla','fuse-js','dexie','idb','tanstack-query-core','chart-js','apache-echarts','d3','tanstack-table','tabulator','quill','bootstrap','morphdom','lit-html','web-awesome','lit','lucide','tom-select','zod','libphonenumber-js','choices-js','cally','filepond','focus-trap','a11y-dialog','sortablejs'];
const click=(ui,name)=>ui.getByRole('button',{name,exact:true}).click();
const shown=(ui,text)=>ui.getByText(text,{exact:true}).waitFor();
async function exercise(ui,id,page){
 if(id==='xstate'){await checkXStateWorkflow(ui,page);}
 else if(id==='zustand-vanilla'){await shown(ui,'Comfortable');await click(ui,'Compact display');await shown(ui,'Compact');await click(ui,'Unmount demo');await click(ui,'Mount demo');await shown(ui,'Compact');}
 else if(id==='fuse-js'){await ui.getByRole('searchbox').fill('Mina');await shown(ui,'2 books');assert.deepEqual(await ui.locator('li').allTextContents(),['Atlas — Mina','Clouds — Mina']);await click(ui,'Unmount demo');await click(ui,'Mount demo');await shown(ui,'3 books');}
 else if(id==='dexie'){await shown(ui,'No books');await click(ui,'Add Atlas');await shown(ui,'Atlas');await click(ui,'Unmount demo');await click(ui,'Mount demo');await shown(ui,'Atlas');await click(ui,'Clear books');await shown(ui,'No books');}
 else if(id==='idb'){await shown(ui,'Draft loaded');await ui.getByRole('textbox',{name:'Note'}).fill('Walk by the river');await click(ui,'Save draft');await shown(ui,'Draft saved');await click(ui,'Unmount demo');await click(ui,'Mount demo');await shown(ui,'Draft loaded');assert.equal(await ui.getByRole('textbox',{name:'Note'}).inputValue(),'Walk by the river');}
 else if(id==='tanstack-query-core'){await shown(ui,'1 order');await click(ui,'Refresh orders');await shown(ui,'2 orders');await click(ui,'Unmount demo');await click(ui,'Mount demo');await shown(ui,'2 orders');}
 else if(id==='chart-js'){
  await ui.locator('#stage canvas').waitFor();await shown(ui,'Jan: 12, Feb: 8');
  await ui.waitForFunction(()=>{const c=document.querySelector('#stage canvas');return c.width>0&&c.height>0&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)});
  await click(ui,'Increase February orders');await shown(ui,'Jan: 12, Feb: 24');
  const canvas=await ui.locator('#stage canvas').elementHandle();
  await click(ui,'Mount chart');assert.ok(await ui.evaluate(el=>el===document.querySelector('#stage canvas'),canvas));
  await click(ui,'Unmount chart');assert.equal(await ui.locator('#stage canvas').count(),0);
  await click(ui,'Mount chart');await shown(ui,'Jan: 12, Feb: 24');
  assert.ok(await ui.evaluate(el=>el!==document.querySelector('#stage canvas'),canvas));
  assert.deepEqual(await ui.evaluate(()=>['demoProof','originalChart','chartFixture'].filter(name=>name in window)),[]);
 }
 else if(['apache-echarts','d3'].includes(id)){
  const selector=id==='d3'?'#stage li':'#stage canvas',initial=id==='d3'?'Feb: 8':'Jan: 12, Feb: 8',updated=id==='d3'?'Feb: 24':'Jan: 12, Feb: 24';
  await ui.locator(selector).first().waitFor();await shown(ui,initial);
  if(id==='apache-echarts')await ui.waitForFunction(()=>[...document.querySelectorAll('#stage canvas')].some(c=>c.width>0&&c.height>0&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)));
  await click(ui,'Increase February orders');await shown(ui,updated);
  if(id==='d3')assert.deepEqual(await ui.locator('li div div').evaluateAll(a=>a.map(e=>e.style.width)),['50%','100%']);
  const node=await ui.locator(selector).first().elementHandle();await click(ui,'Mount chart');assert.ok(await ui.evaluate(([s,n])=>n===document.querySelector(s),[selector,node]));
  await click(ui,'Unmount chart');assert.equal(await ui.locator(selector).count(),0);
  await click(ui,'Mount chart');await shown(ui,updated);assert.ok(await ui.evaluate(([s,n])=>n!==document.querySelector(s),[selector,node]));
  assert.deepEqual(await ui.evaluate(()=>['demoProof','originalChart','chartFixture'].filter(name=>name in window)),[]);
 }
 else if(id==='tanstack-table'||id==='tabulator'){
  const selector=id==='tanstack-table'?'#stage tbody tr':'#stage .tabulator-row';await ui.locator(selector).first().waitFor();if(id==='tabulator')await ui.waitForFunction(()=>window.demoProof.state()?.ready);
  const header=id==='tanstack-table'?ui.getByRole('button',{name:'Stock',exact:true}):ui.locator('.tabulator-col[tabulator-field="stock"]');
  await header.click();if(id==='tanstack-table')await ui.waitForFunction(()=>Boolean(window.demoProof.state()?.direction));else await ui.waitForFunction(()=>window.demoProof.state()?.order?.[0]==='Folders');const first=await ui.evaluate(()=>window.demoProof.state().order);await header.click();await ui.waitForFunction(previous=>window.demoProof.state().order.join(',')!==previous.join(','),first);const second=await ui.evaluate(()=>window.demoProof.state().order);assert.deepEqual([first.join(','),second.join(',')].sort(),['Folders,Pencils','Pencils,Folders']);
  await click(ui,'Unmount demo');await ui.waitForFunction(()=>window.demoProof.retired());assert.equal(await ui.locator(selector).count(),0);await click(ui,'Mount demo');await ui.locator(selector).first().waitFor();
 }
 else if(id==='quill'){await formatDraft(ui);await click(ui,'Unmount demo');assert.equal(await ui.locator('.ql-editor,.ql-toolbar').count(),0);await click(ui,'Mount demo');await ui.locator('.ql-editor strong').getByText('Hello world',{exact:true}).waitFor();assert.equal(await ui.locator('.ql-toolbar').count(),1);}
 else if(id==='bootstrap'){await checkBootstrapShowcase(ui,page);}
 else if(id==='web-awesome'){
  await shown(ui,'View mounted');const select=ui.locator('wa-radio-group'),reminder=ui.getByRole('switch',{name:'Reading reminders'});
  await shown(ui,'Evening session selected');assert.equal(await select.evaluate(e=>e.value),'evening');
  await reminder.focus();await reminder.press('Space');await shown(ui,'Reminders on');
  if(await page.locator('iframe').count())await page.locator('iframe').scrollIntoViewIfNeeded();
  await ui.getByRole('radio',{name:'Weekend',exact:true}).click();await shown(ui,'Weekend session selected');assert.equal(await select.evaluate(e=>e.value),'weekend');await shown(ui,'Reminders on');
  await ui.getByRole('radio',{name:'Weekend',exact:true}).focus();await ui.getByRole('radio',{name:'Weekend',exact:true}).press('ArrowDown');await shown(ui,'Morning session selected');assert.equal(await select.evaluate(e=>e.value),'morning');await shown(ui,'Reminders on');
  await ui.locator('#destroy').click();assert.equal(await ui.locator('wa-card,wa-radio-group,wa-switch,#owner output').count(),0);
  await ui.locator('#mount').click();await shown(ui,'View mounted');await shown(ui,'Reminders off');await shown(ui,'Evening session selected');
 }
 else if(['lit','morphdom','lit-html','lucide'].includes(id)){
  const expected={lit:'1 book',morphdom:'Archive','lit-html':'1',lucide:'Reading'};
  const control=id==='lit'?ui.getByRole('button',{name:'Quantity: 0'}):id==='morphdom'?ui.locator('#message-toggle'):id==='lit-html'?ui.getByRole('button',{name:'Add one'}):ui.getByRole('button',{name:'Start reading'});
  await shown(ui,'View mounted');await control.click();await shown(ui,expected[id]);await ui.locator('#destroy').click();assert.equal(await ui.locator('#owner output').count(),0);await ui.locator('#mount').click();await shown(ui,'View mounted');
 }
 else if(id==='tom-select'){await ui.locator('.ts-control input').click();await ui.locator('.ts-control input').fill('at');await ui.locator('.ts-dropdown .option').getByText('Atlas',{exact:true}).click();await shown(ui,'atlas');await ui.locator('#destroy').click();assert.equal(await ui.locator('.ts-wrapper').count(),0);await ui.locator('#mount').click();await ui.locator('.ts-wrapper').waitFor();}
 else if(id==='zod'){await ui.locator('[name=title]').fill('Sketchbook');await ui.locator('[name=quantity]').fill('2');await ui.getByRole('button',{name:'Validate'}).click();await shown(ui,'Valid order: Sketchbook');await ui.locator('#destroy').click();assert.equal(await ui.locator('#owner form').count(),0);await ui.locator('#mount').click();assert.equal(await ui.locator('[name=title]').inputValue(),'');}
 else if(id==='libphonenumber-js'){const tel=ui.locator('input[type=tel]');await tel.fill('+1 202 555 0123');await click(ui,'Check');await shown(ui,'+1 202 555 0123');await ui.locator('#destroy').click();assert.equal(await ui.locator('#owner input').count(),0);await ui.locator('#mount').click();assert.equal(await tel.inputValue(),'+1 202 555 0123');}
 else if(id==='choices-js'){await ui.locator('.choices__inner').click();await ui.locator('.choices__input--cloned').fill('gre');await ui.locator('.choices__list--dropdown [data-choice]').getByText('Green',{exact:true}).click();await shown(ui,'green');await ui.locator('#destroy').click();assert.equal(await ui.locator('.choices').count(),0);await ui.locator('#mount').click();await shown(ui,'No color selected');}
 else if(id==='cally'){await ui.locator('calendar-month').getByRole('button',{name:'January 18',exact:true}).click();await shown(ui,'2027-01-18');await ui.locator('#destroy').click();assert.equal(await ui.locator('calendar-date').count(),0);await ui.locator('#mount').click();await shown(ui,'2027-01-18');}
 else if(id==='filepond'){const pond=ui.locator('file-pond');await pond.locator('input[type=file]').waitFor({state:'attached'});const chooser=page.waitForEvent('filechooser');await pond.getByText('browse',{exact:true}).click();await(await chooser).setFiles([{name:'readme.txt',mimeType:'text/plain',buffer:Buffer.from('A synthetic project note')}]);await shown(ui,'1 selected');await ui.locator('#destroy').click();assert.equal(await pond.count(),0);await ui.locator('#mount').click();await shown(ui,'0 selected');}
 else if(id==='focus-trap'){await ui.locator('.open').click();await ui.locator('.task input').waitFor();await ui.locator('.done').click();await ui.locator('.task').waitFor({state:'hidden'});await ui.locator('#destroy').click();assert.equal(await ui.locator('.card').count(),0);await ui.locator('#mount').click();await ui.locator('.card').waitFor();}
 else if(id==='a11y-dialog'){await ui.locator('.open').click();await ui.locator('.dialog-content').waitFor();await ui.locator('.dialog-content [data-a11y-dialog-hide]').click();await ui.locator('.dialog').waitFor({state:'hidden'});await ui.locator('#destroy').click();assert.equal(await ui.locator('.card').count(),0);await ui.locator('#mount').click();await ui.locator('.card').waitFor();}
 else if(id==='sortablejs'){await click(ui,'Move Birds up');assert.match(await ui.locator('.status').textContent(),/^Birds/);await ui.locator('#destroy').click();assert.equal(await ui.locator('.books').count(),0);await ui.locator('#mount').click();assert.match(await ui.locator('.status').textContent(),/^Atlas/);}
 else throw Error('Unknown wave fixture '+id);
}

export async function checkWave27Demos({browser,base,selected=ids}){
 const foreign=[],errors=[],bad=[];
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
    if(id==='apache-echarts')await frame.waitForFunction(()=>document.body.scrollWidth<=innerWidth+1);
    const inner=await frame.locator('body').evaluate(e=>({scroll:e.scrollWidth,width:innerWidth}));
    assert.ok(inner.scroll<=inner.width+1,id+' embedded overflow at '+width+': '+JSON.stringify(inner));
   }
   await p.getByRole('button',{name:'Close example',exact:true}).press('Enter');assert.equal(await iframe.count(),0);assert.ok(await button.evaluate(e=>document.activeElement===e));
   await button.press('Enter');const reopened=await(await p.locator('iframe').elementHandle()).contentFrame();await reopened.waitForLoadState();await reopened.locator('h1').waitFor();await p.getByRole('button',{name:'Close example',exact:true}).click();assert.equal(await iframe.count(),0);
   await p.setViewportSize({width:390,height:844});await p.getByRole('link',{name:'Open full-size example',exact:true}).click();await p.waitForURL('**'+run);await exercise(p.mainFrame(),id,p);
   assert.ok(await p.locator('body').evaluate(e=>e.scrollWidth<=innerWidth),id+' direct overflow');
   console.log('PASS',id,'actual guide lazy iframe/direct interaction, lifecycle, close/reopen, 320px responsive, exact source downloads and notices, noJS');
  }finally{await context.close();}
 }
 assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 if(selected.includes('chart-js')) await checkChartJsLifecycleProof({browser,base});
 const charts=selected.filter(id=>['apache-echarts','d3'].includes(id));
 if(charts.length) await checkEChartsD3LifecycleProofs({browser,base,selected:charts});
 if(selected.includes('quill'))await checkQuillLifecycleProofs({browser,base});
}
