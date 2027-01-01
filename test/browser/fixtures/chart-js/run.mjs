import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ecosystemLocalRoute} from '../../ecosystem-local-route.mjs';
import {checkChartLifecycle} from './check-chart-lifecycle.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');

// Separate proof pass, with a test-only bundle built from canonical source.
export async function checkChartJsLifecycleProof({browser,base}){
 const output=new URL('../../../../output/ecosystem-fixtures/chart-js/',import.meta.url);
 let manifest;
 try { manifest=JSON.parse(await readFile(new URL('manifest.json',output),'utf8')); }
 catch(error) { throw new Error('Build the package-local Chart.js lifecycle fixture first: node test/browser/fixtures/chart-js/rebuild.mjs /absolute/path/to/demo/node_modules', {cause:error}); }
 const source=await readFile(new URL('../../../../site/ecosystem/chart-js/run/source/index.js.txt',import.meta.url));
 const observer=await readFile(new URL('./observe-chart.mjs',import.meta.url));
 const proof=await readFile(new URL('proof.js',output));
 assert.equal(hash(source),manifest.sourceSha256,'Rebuild stale Chart.js lifecycle source fixture');
 assert.equal(hash(observer),manifest.observerSha256,'Rebuild stale Chart.js lifecycle observer');
 assert.equal(hash(proof),manifest.fixtureSha256,'Chart.js test-only fixture integrity');
 const guide='/ecosystem/chart-js/',run=guide+'run/';
 for(const embedded of [false,true]){
  const foreign=[],errors=[],bad=[];
  const context=await browser.newContext({viewport:{width:390,height:844}});
  try{
   await context.route('**/*',ecosystemLocalRoute(base,foreign));
   let intercepted=0;
   await context.route(base+run+'assets/demo.js',route=>{intercepted++;return route.fulfill({body:proof,contentType:'text/javascript'})});
   const page=await context.newPage();
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
   await page.goto(base+(embedded?guide:run));
   if(embedded)await page.getByRole('button',{name:'Run example',exact:true}).click();
   const ui=embedded?await(await page.locator('iframe').elementHandle()).contentFrame():page.mainFrame();
   await checkChartLifecycle(ui);
   assert.equal(intercepted,1);
   assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
   console.log('PASS chart-js test-only exact-source lifecycle',embedded?'guide iframe':'direct');
  }finally{await context.close()}
 }
}
