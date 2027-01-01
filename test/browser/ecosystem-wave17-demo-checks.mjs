import { checkGridStackDashboard } from './ecosystem-workflow-gridstack-checks.mjs';
import { checkBulmaShowcase, checkDaisyShowcase } from './ecosystem-component-showcase-checks.mjs';
import { checkLeafletLifecycleProofs } from './fixtures/leaflet/run.mjs';
import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ids=['bulma','radix-colors','open-props','tailwind-css','daisyui','swiper','embla-carousel','gridstack','leaflet','cytoscape-js','mermaid','interact-js','motion','anime-js','i18next','date-fns','day-js'];
const click=(ui,name)=>ui.getByRole('button',{name,exact:true}).click();
const shown=(ui,text)=>ui.getByText(text,{exact:true}).waitFor();
const mounted=ui=>ui.getByText('View mounted',{exact:true}).waitFor();
const retire=async(ui,selector)=>{await ui.locator('#destroy').click();assert.equal(await ui.locator(selector).count(),0);await ui.locator('#mount').click();};
async function exercise(ui,id,page){
 if(id==='bulma'){await checkBulmaShowcase(ui,page);return;}
 if(id==='daisyui'){await checkDaisyShowcase(ui,page);return;}
 const css={
  'radix-colors':['Light palette','Dark palette','.theme-toggle','.preview','backgroundColor'],
  'open-props':['Compact','Spacious','.density-toggle','.reading-card','paddingTop'],
  'tailwind-css':['All books','Unread books','.filter-toggle','.reading-grid','display']
 };
 if(css[id]){
  await mounted(ui);const [initial,changed,control,style,property]=css[id],owner=ui.locator('#owner'),output=owner.locator('output'),styled=owner.locator(style);
  assert.equal(await output.textContent(),initial);const before=await styled.evaluate((e,p)=>getComputedStyle(e)[p],property);await owner.locator(control).click();await shown(ui,changed);
  if(id==='tailwind-css')assert.equal(await owner.locator('article').count(),1);else assert.notEqual(await styled.evaluate((e,p)=>getComputedStyle(e)[p],property),before);
  await retire(ui,'#owner output');assert.equal(await output.textContent(),initial);
 }else if(id==='swiper'){
  await mounted(ui);const slider=ui.locator('.swiper');await slider.locator('.swiper-slide-active').waitFor();assert.match(await slider.locator('.swiper-slide-active').textContent(),/small moon/);await ui.locator('.next').click();await ui.waitForFunction(()=>document.querySelector('.swiper-slide-active')?.textContent.includes('rubber duck'));await retire(ui,'.swiper');await slider.locator('.swiper-slide-active').waitFor();assert.match(await slider.locator('.swiper-slide-active').textContent(),/small moon/);
 }else if(id==='embla-carousel'){
  await mounted(ui);await shown(ui,'Postcard 1 of 3');await click(ui,'Next');await shown(ui,'Postcard 2 of 3');await ui.waitForFunction(()=>{const e=document.querySelector('.embla__container'),p=e.parentElement.getBoundingClientRect(),s=e.children[1].getBoundingClientRect();return Math.abs(p.left-s.left)<2});await retire(ui,'.embla__viewport');await shown(ui,'Postcard 1 of 3');
 }else if(id==='gridstack'){await checkGridStackDashboard(ui,page);
 }else if(['leaflet','cytoscape-js','mermaid'].includes(id)){
  const sel=id==='leaflet'?'#stage .map':id==='cytoscape-js'?'#stage .graph':'#stage .diagram svg';await ui.locator(sel).first().waitFor();
  if(id==='leaflet'){await ui.getByText('Trailhead',{exact:true}).waitFor();await ui.getByText('Lookout',{exact:true}).waitFor();await ui.getByRole('button',{name:'Zoom in'}).click();await click(ui,'Fit route');await click(ui,'Move marker');await shown(ui,'Latitude: 0.012° · Longitude: 0.015°');}
  else if(id==='cytoscape-js'){await ui.waitForFunction(()=>window.demoProof.state()?.point);const plan=ui.getByRole('button',{name:'Plan',exact:true});await plan.press('Enter');assert.equal(await plan.getAttribute('aria-pressed'),'true');assert.equal(await ui.evaluate(()=>window.demoProof.active.current.cy.$id('plan').selected()),true);await ui.locator(sel).scrollIntoViewIfNeeded();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const pos=await ui.evaluate(()=>window.demoProof.state().point);const box=await ui.locator(sel).boundingBox();assert.ok(box);await ui.locator(sel).click({position:pos});await ui.waitForFunction(()=>window.demoProof.state()?.status==='Build');assert.equal(await ui.getByRole('button',{name:'Build',exact:true}).getAttribute('aria-pressed'),'true');assert.equal(await plan.getAttribute('aria-pressed'),'false');const blank=await ui.evaluate(()=>{const cy=window.demoProof.active.current.cy,box=cy.elements().renderedBoundingBox();return [{x:6,y:6},{x:cy.width()-6,y:6},{x:6,y:cy.height()-6},{x:cy.width()-6,y:cy.height()-6}].find(p=>p.x<box.x1-4||p.x>box.x2+4||p.y<box.y1-4||p.y>box.y2+4);});assert.ok(blank,'actual blank graph point');await ui.locator(sel).click({position:blank});await ui.waitForFunction(()=>window.demoProof.active.current.cy.nodes(':selected').length===0&&window.demoProof.state().status==='Choose a node');assert.deepEqual(await ui.locator('.choose-node').evaluateAll(controls=>controls.map(c=>c.getAttribute('aria-pressed'))),['false','false','false']);await plan.press('Enter');assert.equal(await plan.getAttribute('aria-pressed'),'true');}
  else{await ui.waitForFunction(()=>window.demoProof.state()?.text.includes('B'));const before=await ui.evaluate(()=>window.demoProof.state().svg);await click(ui,'Switch diagram');await ui.waitForFunction(prev=>window.demoProof.state()?.svg!==prev&&window.demoProof.state()?.text.includes('C'),before);}
  await click(ui,'Unmount demo');if(id!=='leaflet')await ui.waitForFunction(()=>window.demoProof.retired());assert.equal(await ui.locator(sel).count(),0);await click(ui,'Mount demo');await ui.locator(sel).first().waitFor();if(id==='leaflet')await shown(ui,'Latitude: 0.012° · Longitude: 0.015°');
 }else if(id==='interact-js'){
  await ui.locator('.right').click();await shown(ui,'20, 0');
  const viewport=page.viewportSize();
  await page.setViewportSize({width:900,height:844});
  const tile=ui.locator('.tile'),track=ui.locator('.track');
  await tile.scrollIntoViewIfNeeded();const b=await tile.boundingBox(),t=await track.boundingBox();
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();
  await page.mouse.move(t.x+t.width-8,b.y+b.height/2,{steps:20});await page.mouse.up();
  assert.ok(parseInt(await ui.locator('.status').textContent(),10)>200,'actual pointer drag to far edge');
  await page.setViewportSize({width:320,height:844});
  await ui.waitForFunction(()=>{const track=document.querySelector('.track'),tile=document.querySelector('.tile');return tile.getBoundingClientRect().right<=track.getBoundingClientRect().right+1&&Math.round(new DOMMatrixReadOnly(getComputedStyle(tile).transform).m41)===track.clientWidth-tile.offsetWidth;});
  await page.setViewportSize(viewport);
  await retire(ui,'.tile');await shown(ui,'0, 0');
 }
 else if(id==='motion'||id==='anime-js'){
  const selector=id==='motion'?'.parcel':'.dot',end=id==='motion'?120:100;await ui.locator('.play').click();await ui.waitForFunction(({selector,end})=>[...document.querySelectorAll(selector)].every(e=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(e).transform).m41-end)<2),{selector,end});await ui.locator('.reset').click();assert.ok(await ui.locator(selector).evaluateAll(els=>els.every(e=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(e).transform).m41)<2)));await retire(ui,selector);
 }else if(id==='i18next'){await click(ui,'Français');await shown(ui,'Projets');await shown(ui,'2 projets');assert.equal(await ui.locator('html').getAttribute('lang'),'fr');await ui.locator('#destroy').click();assert.equal(await ui.locator('#owner h2').count(),0);await click(ui,'English');await ui.locator('#mount').click();await shown(ui,'Projects');}
 else if(id==='date-fns'){await shown(ui,'Mar 13 – Mar 15, 2027 · 3 dates');await ui.locator('[name=end]').fill('2027-03-13');await shown(ui,'Mar 13 – Mar 13, 2027 · 1 date');await retire(ui,'[name=start]');await shown(ui,'Mar 13 – Mar 15, 2027 · 3 dates');}
 else if(id==='day-js'){await shown(ui,'2026-06-05 23:00');await ui.locator('[name=zone]').selectOption('Europe/London');await shown(ui,'2026-06-05 15:00');await retire(ui,'[name=zone]');await shown(ui,'2026-06-05 23:00');}
 else throw Error('Unknown wave fixture '+id);
}

export async function checkWave17Demos({browser,base,selected=ids}){
 const foreign=[],errors=[],bad=[],overflows=[],fixtureFailures=[];
 const local=context=>context.route('**/*',ecosystemLocalRoute(base,foreign));
 const no=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},acceptDownloads:true});await local(no);
 try {
  const p=await no.newPage();
  for(const id of selected){
   const guide='/ecosystem/'+id+'/', run=guide+'run/';await p.goto(base+guide);assert.equal(await p.getByRole('button',{name:'Run example',exact:true}).count(),0);assert.equal(await p.locator('iframe').count(),0);
   await p.locator('.ecosystem-runnable-example details summary').click();
   for(const name of ['package.json','index.html','index.js','style.css',...(['tailwind-css','daisyui'].includes(id)?['vite.config.js']:[])]){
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
    if(id==='cytoscape-js') { const before=await frame.locator('body').evaluate(e=>({scroll:e.scrollWidth,width:innerWidth})); await frame.waitForFunction(()=>document.body.scrollWidth<=innerWidth+1,{},{timeout:1200}); const after=await frame.locator('body').evaluate(e=>({scroll:e.scrollWidth,width:innerWidth})); if(before.scroll>before.width+1)console.log('RESIZE settled',id,width,JSON.stringify({before,after})); }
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
 if(selected.includes('leaflet'))await checkLeafletLifecycleProofs({browser,base});
}
