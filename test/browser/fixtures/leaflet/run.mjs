import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { ecosystemLocalRoute } from '../../ecosystem-local-route.mjs';
import { rebuildLeafletFixtures } from './rebuild.mjs';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const snapshot = ui => ui.evaluate(() => window.leafletFixture.snapshot());
async function check(ui) {
  await ui.locator('.leaflet-container').waitFor();
  const initial = (await snapshot(ui))[0];
  assert.deepEqual([initial.point.lat,initial.point.lng,initial.layer,initial.connected],[0,0,true,true]);
  assert.ok(initial.paneCount > 0);assert.ok(initial.routeLayer);assert.deepEqual(initial.routePoints,[[0,0],[0.006,0.004],[0.012,0.015]]);
  await ui.getByRole('button',{name:'Zoom in'}).click();await ui.waitForFunction(z=>window.leafletFixture.snapshot()[0].zoom>z,initial.zoom);
  await ui.getByRole('button',{name:'Fit route',exact:true}).click();await ui.waitForFunction(z=>window.leafletFixture.snapshot()[0].zoom===z,initial.zoom);
  await ui.getByRole('button',{name:'Move marker',exact:true}).click();
  let [old] = await snapshot(ui);
  assert.deepEqual([old.point.lat,old.point.lng],[0.012,0.015]);
  assert.equal(old.markerWrites, 1);
  await ui.getByRole('button',{name:'Unmount demo',exact:true}).click();
  [old] = await snapshot(ui);
  assert.equal(old.removed,1,'actual Leaflet map remove count');
  assert.deepEqual([old.destroyed,old.connected,old.released,old.layer,old.routeLayer,old.paneCount],[true,false,true,false,false,0]);
  await ui.evaluate(() => window.leafletFixture.editLocation());
  assert.deepEqual((await snapshot(ui))[0],old,'retired owner did not receive model mutation');
  await ui.getByRole('button',{name:'Mount demo',exact:true}).click();
  let [retired,current] = await snapshot(ui);
  assert.notEqual(retired.cid,current.cid);
  assert.deepEqual([current.point.lat,current.point.lng,current.layer,current.removed],[0.02,0.025,true,0]);
  assert.deepEqual(retired,old);
  await ui.getByRole('button',{name:'Unmount demo',exact:true}).click();
  [retired,current] = await snapshot(ui);
  assert.deepEqual([retired.removed,current.removed,current.layer,current.routeLayer,current.paneCount],[1,1,false,false,0]);
}
export async function checkLeafletLifecycleProofs({browser,base}){
  await rebuildLeafletFixtures();
  const output=new URL('../../../../output/ecosystem-fixtures/leaflet/',import.meta.url);
  const {examples:{leaflet:record},lockSha256}=JSON.parse(await readFile(new URL('manifest.json',output),'utf8'));
  assert.equal(hash(await readFile(new URL('./deps/package-lock.json',import.meta.url))),lockSha256);
  assert.equal(hash(await readFile(new URL('./observe.mjs',import.meta.url))),record.observerSha256);
  assert.equal(hash(await readFile(new URL('../../../../site/ecosystem/leaflet/run/source/index.js.txt',import.meta.url))),record.sourceSha256);
  const guide='/ecosystem/leaflet/',run=guide+'run/';
  for(const {embedded,variant} of [{embedded:false,variant:'proof'},{embedded:true,variant:'proof'},{embedded:false,variant:'fault-remove'}]){
    const payload=await readFile(new URL('leaflet/'+variant+'.js',output));
    assert.equal(hash(payload),record.variants[variant].bundleSha256);
    const foreign=[],errors=[],bad=[],context=await browser.newContext({viewport:{width:390,height:844}});
    try{
      await context.route('**/*',ecosystemLocalRoute(base,foreign));
      let intercepted=0;await context.route(base+run+'assets/demo.js',route=>{intercepted++;return route.fulfill({body:payload,contentType:'text/javascript'})});
      const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
      await p.goto(base+(embedded?guide:run));if(embedded)await p.getByRole('button',{name:'Run example',exact:true}).click();
      const ui=embedded?await(await p.locator('iframe').elementHandle()).contentFrame():p.mainFrame();
      if(variant==='proof'){await check(ui);console.log('PASS leaflet actual source lifecycle proof',embedded?'guide iframe':'direct');}
      else{
        await assert.rejects(check(ui),/actual Leaflet map remove count/);
        const [r]=await snapshot(ui);
        assert.deepEqual([r.removed,r.layer,r.destroyed,r.connected],[0,true,true,false]);
        assert.ok(r.paneCount>0);
        console.log('PASS leaflet omitted map.remove fault detected with actual retained layer and panes despite View destruction');
      }
      assert.equal(intercepted,1);assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
    }finally{await context.close()}
  }
}
