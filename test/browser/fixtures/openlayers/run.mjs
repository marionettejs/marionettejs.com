import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';import{ecosystemLocalRoute}from'../../ecosystem-local-route.mjs';import{rebuildOpenLayersFixtures}from'./rebuild.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex'),snapshot=ui=>ui.evaluate(()=>openlayersFixture.snapshot());
async function check(ui){
 await ui.locator('.map canvas').waitFor();let [r]=await snapshot(ui);assert.deepEqual(r.projected,r.expected);assert.ok(r.projected.every(v=>Math.abs(v)<1e-6));assert.ok(!r.inside&&r.target&&r.features===2);const originalZoom=r.zoom;
 await ui.getByRole('button',{name:'+',exact:true}).click();await ui.waitForFunction(z=>openlayersFixture.snapshot()[0].zoom>z+.5,originalZoom);
 await ui.getByRole('button',{name:'Fit features',exact:true}).click();await ui.waitForFunction(z=>Math.abs(openlayersFixture.snapshot()[0].zoom-z)<.02,originalZoom);
 await ui.getByRole('button',{name:'Move point',exact:true}).click();[r]=await snapshot(ui);assert.deepEqual(r.projected,r.expected);assert.ok(r.projected[0]>1000&&r.projected[1]>1000&&r.inside);
 await ui.getByRole('button',{name:'Unmount demo',exact:true}).click();[r]=await snapshot(ui);
 assert.equal(r.disposals,1,'actual OpenLayers dispose count');assert.deepEqual([r.target,r.disposed,r.destroyed,r.connected,r.released],[false,true,true,false,true]);const retiredPoint=r.projected;
 await ui.evaluate(()=>openlayersFixture.edit());[r]=await snapshot(ui);assert.deepEqual(r.projected,retiredPoint,'retired point does not receive model updates');
 await ui.getByRole('button',{name:'Mount demo',exact:true}).click();await ui.locator('.map canvas').waitFor();const [old,current]=await snapshot(ui);assert.notEqual(old.cid,current.cid);assert.deepEqual(current.projected,current.expected);assert.ok(current.inside&&current.target&&current.features===2);assert.deepEqual(old.projected,retiredPoint);
}
export async function checkOpenLayersLifecycleProofs({browser,base}){
 await rebuildOpenLayersFixtures();const output=new URL('../../../../output/ecosystem-fixtures/openlayers/',import.meta.url);const {examples:{openlayers:record},lockSha256}=JSON.parse(await readFile(new URL('manifest.json',output),'utf8'));
 assert.equal(hash(await readFile(new URL('./deps/package-lock.json',import.meta.url))),lockSha256);assert.equal(hash(await readFile(new URL('./observe.mjs',import.meta.url))),record.observerSha256);assert.equal(hash(await readFile(new URL('../../../../site/ecosystem/openlayers/run/source/index.js.txt',import.meta.url))),record.sourceSha256);
 const guide='/ecosystem/openlayers/',run=guide+'run/';
 for(const{embedded,variant}of[{embedded:false,variant:'proof'},{embedded:true,variant:'proof'},{embedded:false,variant:'fault-dispose'}]){
  const payload=await readFile(new URL('openlayers/'+variant+'.js',output));assert.equal(hash(payload),record.variants[variant].bundleSha256);
  const context=await browser.newContext({viewport:{width:390,height:844}}),foreign=[],errors=[],bad=[];
  try{await context.route('**/*',ecosystemLocalRoute(base,foreign));let intercept=0;await context.route(base+run+'assets/demo.js',r=>{intercept++;return r.fulfill({body:payload,contentType:'text/javascript'})});
   const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});await p.goto(base+(embedded?guide:run));if(embedded)await p.getByRole('button',{name:'Run example',exact:true}).click();const ui=embedded?await(await p.locator('iframe').elementHandle()).contentFrame():p.mainFrame();
   if(variant==='proof'){await check(ui);console.log('PASS OpenLayers actual projected geometry, zoom/fit, owner disposal and retained location',embedded?'guide iframe':'direct');}
   else{await assert.rejects(check(ui),/actual OpenLayers dispose count/);const[r]=await snapshot(ui);assert.deepEqual([r.disposals,r.target,r.disposed,r.destroyed,r.connected],[0,false,false,true,false]);console.log('PASS OpenLayers omitted dispose detected despite target detach and View destruction');}
   assert.equal(intercept,1);assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  }finally{await context.close()}
 }
}
