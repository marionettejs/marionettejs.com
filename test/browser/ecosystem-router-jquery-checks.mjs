import {readFile} from 'node:fs/promises';
import { ecosystemLocalRoute } from './ecosystem-local-route.mjs';
import assert from 'node:assert/strict';

// Install before navigating a fresh direct example document; read-only test instrumentation.
async function installNavigationAudit(page) {
  await page.addInitScript(() => {
    const add=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener;
    const listeners=new Map();
    function relevant(target,type){return target===window && ['popstate','hashchange'].includes(type)
      || target===window.navigation && type==='navigate';}
    function key(target,type){return (target===window?'window':'navigation')+':'+type;}
    EventTarget.prototype.addEventListener=function(type,fn,options){
      if(relevant(this,type)&&fn){const k=key(this,type);if(!listeners.has(k))listeners.set(k,new Map());listeners.get(k).set(fn,options?.signal);}
      return add.call(this,type,fn,options);
    };
    EventTarget.prototype.removeEventListener=function(type,fn,options){
      if(relevant(this,type)&&fn)listeners.get(key(this,type))?.delete(fn);
      return remove.call(this,type,fn,options);
    };
    window.demoListenerAudit=()=>Object.fromEntries([...listeners].map(([k,v])=>[k,[...v.values()].filter(signal=>!signal?.aborted).length]));
  });
}
const click=(context,id)=>context.locator('#'+id).click();
const title=(context,text)=>context.waitForFunction(t=>document.querySelector('#stage h2')?.textContent===t,text);
const status=(context,text)=>context.waitForFunction(t=>document.querySelector('#status').textContent===t,text);
async function settled(context){
  await context.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}
function total(a){return Object.values(a||{}).reduce((n,x)=>n+x,0);}
async function proveRouter(context,id,{embedded=false}={}) {
  if(id==='isorouter-core'&&embedded){
    await status(context,'Open full-size example');
    assert.equal(await context.locator('button:enabled').count(),0);
    assert.equal(await context.evaluate(()=>Boolean(window.demoProof?.owner)),false);
    return 'Explicit embedded full-size fallback; full-size native run tested separately';
  }
  await title(context,'Home');
  const mountedAudit=embedded?null:await context.evaluate(()=>window.demoListenerAudit?.());
  await click(context,'books');await title(context,'Books');
  await click(context,'back');await title(context,'Home');
  if(id==='wayfinder'&&embedded) {
    assert.equal(await context.locator('#forward').isDisabled(),true);
    await click(context,'books');
  } else {await click(context,'forward');}
  await title(context,'Books');
  await click(context,'slow');await status(context,'Waiting for slow route');
  await click(context,'home');await title(context,'Home');
  await click(context,'release');await settled(context);
  assert.equal(await context.locator('#stage h2').textContent(),'Home');
  if(id!=='universal-router'){
    assert.equal(await context.evaluate(()=>window.demoProof.owner.guardSignal?.aborted),true,
      'superseded route signal must abort');
  }
  await click(context,'missing');await title(context,'Not found');
  await click(context,'retire');await status(context,'Retired');
  assert.equal(await context.locator('#stage h2').count(),0);
  assert.equal(await context.evaluate(()=>window.demoProof.previous.region.isDestroyed()),true);
  assert.equal(await context.evaluate(()=>window.demoProof.previous.active),false);
  const notifications=await context.evaluate(()=>window.demoProof.previous.notifications);
  if(!embedded&&mountedAudit){
    const after=await context.evaluate(()=>window.demoListenerAudit?.());
    assert.ok(total(mountedAudit)>0,'actual native routing listeners installed');
    assert.equal(total(after),0,'all observed routing listeners retired');
  }
  await click(context,'mount');
  // The prior B correction deliberately preserves an incoming browser hash across owner remount.
  // Embedded memory routers still begin Home; actual direct native hash routers preserve the last route.
  const preservesHash=!embedded&&['universal-router','wayfinder'].includes(id);
  if(preservesHash)assert.equal(await context.evaluate(()=>location.hash),'#/unknown');
  await title(context,preservesHash?'Not found':'Home');
  await click(context,'books');await title(context,'Books');
  assert.equal(await context.evaluate(()=>window.demoProof.previous.notifications),notifications,
    'retired owner did not receive subsequent route notification');
  await click(context,'retire');await status(context,'Retired');
  return (embedded?'in-frame':'direct')+' route: Home/Books, '+(id==='wayfinder'&&embedded?'Back (Forward explicitly unsupported)':'Back/Forward')+', held route superseded, missing route, retired listeners and fresh owner';
}
async function proveJQuery(context) {
  await context.waitForFunction(()=>window.demoProof?.active);
  assert.equal(await context.evaluate(()=>window.demoProof.jquery),'4.1.0');
  assert.equal(await context.evaluate(()=>window.demoProof.active.getUI('add').jquery),'4.1.0');
  const read=()=>context.locator('#stage output').textContent();
  assert.equal(await read(),'0');
  await context.locator('#stage .add').click();assert.equal(await read(),'1');
  await click(context,'rerender');assert.equal(await read(),'1');
  await context.locator('#stage .add').press('Enter');assert.equal(await read(),'2');
  await click(context,'retire');assert.equal(await context.locator('#stage .add').count(),0);
  await click(context,'old-click');
  assert.equal(await context.evaluate(()=>window.demoProof.previous.count),2);
  assert.equal(await context.evaluate(()=>window.demoProof.previous.$button),undefined);
  assert.equal(await context.evaluate(()=>window.demoProof.unrelated),1);
  await click(context,'mount');assert.equal(await read(),'0');
  await click(context,'old-click');assert.equal(await read(),'0');
  assert.equal(await context.evaluate(()=>window.demoProof.unrelated),2);
  await context.locator('#stage .add').click();assert.equal(await read(),'1');
  return 'Actual JQueryDomApi and jQuery 4.1.0, click/keyboard/redraw, retired namespaced handler dead, independent listener retained, fresh View and counter';
}

const ids=['universal-router','isorouter-core','wayfinder','jquery'];
const fixtureCSP="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";
export async function checkRouterJQueryDemos({browser,base,selected=ids}) {
 for(const id of selected){
  const guide='/ecosystem/'+id+'/',run=guide+'run/',context=await browser.newContext({viewport:{width:320,height:850},acceptDownloads:true});
  context.setDefaultTimeout(8000);const external=[],errors=[],bad=[],loads=[];
  await context.route('**/*',ecosystemLocalRoute(base,external));
  // The same explicit strict local response profile used for original qualification.
  // This does not assert a production header that is not configured by this fixture.
  await context.route(base+run, async route=>{const response=await route.fetch();await route.fulfill({response,headers:{...response.headers(),'content-security-policy':fixtureCSP}});});
  const page=await context.newPage();await installNavigationAudit(page);
  await page.addInitScript(()=>{window.cspViolations=[];document.addEventListener('securitypolicyviolation',e=>window.cspViolations.push(e.violatedDirective));});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',q=>{if(q.url().includes('/run/'))loads.push(q.url());});
  page.on('response',r=>{if(r.url().startsWith(base+'/')&&r.status()>=400)bad.push(r.url());});
  try {
    await page.goto(base+guide);const button=page.getByRole('button',{name:'Run example',exact:true});await button.waitFor();
    assert.equal(await page.locator('iframe').count(),0);assert.equal(loads.length,0);
    await button.press('Enter');const iframe=page.locator('iframe');await iframe.waitFor();assert.equal(await iframe.getAttribute('src'),run);
    const sandbox=await iframe.getAttribute('sandbox');const frame=await(await iframe.elementHandle()).contentFrame();assert.ok(frame);
    const embedded=id==='jquery'?await proveJQuery(frame):await proveRouter(frame,id,{embedded:true});assert.deepEqual(await frame.evaluate(()=>cspViolations),[]);
    assert.equal(page.url(),base+guide);
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),id+' outer overflow');
    assert.ok(await frame.evaluate(()=>document.body.scrollWidth<=innerWidth),id+' inner overflow');
    await page.getByRole('button',{name:'Close example',exact:true}).press('Enter');
    assert.equal(await iframe.count(),0);assert.ok(await button.evaluate(el=>document.activeElement===el));
    await button.press('Enter');const fresh=await(await page.locator('iframe').elementHandle()).contentFrame();await fresh.locator('h1').waitFor();
    if(id==='isorouter-core') await fresh.waitForFunction(()=>document.querySelector('#status')?.textContent==='Open full-size example');
    else if(id==='jquery')await fresh.waitForFunction(()=>document.querySelector('#stage output')?.textContent==='0');
    else await fresh.waitForFunction(()=>document.querySelector('#stage h2')?.textContent==='Home');
    await page.getByRole('button',{name:'Close example',exact:true}).press('Enter');
    await page.getByRole('link',{name:'Open full-size example',exact:true}).click();await page.waitForURL('**'+run);
    const direct=id==='jquery'?await proveJQuery(page):await proveRouter(page,id);
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    assert.deepEqual(await page.evaluate(()=>cspViolations),[]);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
    const plain=await browser.newContext({javaScriptEnabled:false,acceptDownloads:true,viewport:{width:320,height:850}});
    await plain.route('**/*',ecosystemLocalRoute(base,external));
    try {
      const p=await plain.newPage();await p.goto(base+guide);assert.equal(await p.getByRole('button',{name:'Run example'}).count(),0);
      await p.locator('.ecosystem-runnable-example details summary').click();
      for(const name of ['package.json','index.html','index.js','style.css']){
        const link=p.locator('.ecosystem-runnable-example details').getByRole('link',{name,exact:true});
        const href=await link.getAttribute('href');const bytes=await readFile(new URL('../../site'+href,import.meta.url));
        const served=await p.request.get(base+href);assert.ok(served.ok());assert.deepEqual(await served.body(),bytes);
        const [download]=await Promise.all([p.waitForEvent('download'),link.click()]);
        assert.equal(download.suggestedFilename(),name);assert.deepEqual(await readFile(await download.path()),bytes);
      }
      const notices=await p.request.get(base+run+'licenses.txt');assert.ok(notices.ok());assert.deepEqual(await notices.body(),await readFile(new URL('../../site'+run+'licenses.txt',import.meta.url)));
      await p.getByRole('link',{name:'Open full-size example'}).click();
      assert.ok(await p.locator('noscript').isVisible());
    }finally{await plain.close();}
    assert.deepEqual(external,[]);
    console.log('PASS built guide',id,JSON.stringify({sandboxAttribute:sandbox,direct,embedded,lazy:true,closeAndReopen:true,downloads:'exact',noJS:true,viewport320:true,explicitStrictRunProfile:true,externalRunRequests:0}));
  }finally{await context.close();}
 }
}
