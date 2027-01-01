import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';
import{ecosystemLocalRoute}from'../../ecosystem-local-route.mjs';
import{checkEChartsLifecycle,checkD3Lifecycle}from'./check-lifecycle.mjs';import{rebuildEChartsD3Fixtures}from'./rebuild.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const faults={'apache-echarts':{'fault-dispose':/actual ECharts dispose count/,'fault-observer':/actual ResizeObserver disconnect count/},d3:{'fault-detach':/actual D3 View destroyed/}};
export async function checkEChartsD3LifecycleProofs({browser,base,selected}){
 await rebuildEChartsD3Fixtures({selected});const output=new URL('../../../../output/ecosystem-fixtures/echarts-d3/',import.meta.url);
 const manifest=JSON.parse(await readFile(new URL('manifest.json',output),'utf8'));assert.equal(hash(await readFile(new URL('./deps/package-lock.json',import.meta.url))),manifest.lockSha256);
 for(const id of selected){
  const check=id==='d3'?checkD3Lifecycle:checkEChartsLifecycle,guide='/ecosystem/'+id+'/',run=guide+'run/',record=manifest.examples[id];
  const source=await readFile(new URL('../../../../site'+run+'source/index.js.txt',import.meta.url)),observer=await readFile(new URL(id==='d3'?'./observe-d3.mjs':'./observe-echarts.mjs',import.meta.url));
  assert.equal(hash(source),record.sourceSha256);assert.equal(hash(observer),record.observerSha256);assert.equal(hash(source),record.variants.proof.sourceSha256);
  const cases=[{embedded:false,variant:'proof'},{embedded:true,variant:'proof'},...Object.keys(faults[id]).map(variant=>({embedded:false,variant}))];
  for(const {embedded,variant}of cases){
   const payload=await readFile(new URL(id+'/'+variant+'.js',output));assert.equal(hash(payload),record.variants[variant].bundleSha256);
   const foreign=[],errors=[],bad=[],context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    await context.route('**/*',ecosystemLocalRoute(base,foreign));let intercepted=0;await context.route(base+run+'assets/demo.js',route=>{intercepted++;return route.fulfill({body:payload,contentType:'text/javascript'})});
    const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
    await p.goto(base+(embedded?guide:run));if(embedded)await p.getByRole('button',{name:'Run example',exact:true}).click();const ui=embedded?await(await p.locator('iframe').elementHandle()).contentFrame():p.mainFrame();
    if(variant==='proof'){await check(ui);console.log('PASS',id,'actual source lifecycle proof',embedded?'guide iframe':'direct')}
    else{
      assert.notEqual(record.variants[variant].sourceSha256,record.sourceSha256);await assert.rejects(check(ui),faults[id][variant]);const state=await ui.evaluate(()=>window.chartFixture.snapshot());
      if(variant==='fault-dispose')assert.deepEqual(state.map(r=>[r.disposals,r.disposed,r.registered]),[[0,false,true]]);
      if(variant==='fault-observer')assert.deepEqual(state.map(r=>[r.disconnects,r.targets]),[[0,1]]);
      if(variant==='fault-detach'){assert.deepEqual(state.map(r=>[r.destroyed,r.connected]),[[false,false]]);const count=state[0].renders;await ui.evaluate(()=>window.chartFixture.editOrders(31));assert.ok((await ui.evaluate(()=>window.chartFixture.snapshot()))[0].renders>count)}
      console.log('PASS',id,'deliberate lifecycle fault detected',variant);
    }
    assert.equal(intercepted,1);assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
   }finally{await context.close()}
  }
 }
}
