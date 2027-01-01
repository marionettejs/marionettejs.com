import assert from'node:assert/strict';
import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';
import{ecosystemLocalRoute}from'../../ecosystem-local-route.mjs';import{rebuildQuillFixtures}from'./rebuild.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
export async function formatDraft(ui){
 const editor=ui.locator('.ql-editor');await editor.waitFor();
 await editor.click();await editor.press('End');await editor.pressSequentially(' world');
 await editor.press('ControlOrMeta+a');await ui.locator('.ql-bold').click();
 await editor.locator('strong').getByText('Hello world',{exact:true}).waitFor();
}
async function check(ui){
 await formatDraft(ui);let [r]=await ui.evaluate(()=>quillFixture.snapshot());assert.ok(r.handlerAdded);assert.ok(r.enabled);assert.ok(r.delta.some(op=>op.attributes?.bold&&op.insert.includes('Hello world')));assert.deepEqual(r.model,r.delta);
 const delta=r.delta;await ui.getByRole('button',{name:'Unmount demo',exact:true}).click();
 [r]=await ui.evaluate(()=>quillFixture.snapshot());assert.equal(r.handlerRemoved,true,'actual Quill off of owned text-change handler');assert.deepEqual([r.enabled,r.destroyed,r.connected,r.holderConnected,r.released],[false,true,false,false,true]);assert.deepEqual(r.delta,delta);
 await ui.getByRole('button',{name:'Mount demo',exact:true}).click();await ui.locator('.ql-editor strong').getByText('Hello world',{exact:true}).waitFor();const [old,current]=await ui.evaluate(()=>quillFixture.snapshot());assert.notEqual(old.cid,current.cid);assert.deepEqual(current.delta,delta);assert.deepEqual(current.model,delta);assert.ok(current.enabled&&current.handlerAdded);assert.equal(await ui.locator('.ql-toolbar').count(),1);
}
export async function checkQuillLifecycleProofs({browser,base}){
 await rebuildQuillFixtures();const output=new URL('../../../../output/ecosystem-fixtures/quill/',import.meta.url);const {examples:{quill:record},lockSha256}=JSON.parse(await readFile(new URL('manifest.json',output),'utf8'));
 assert.equal(hash(await readFile(new URL('./deps/package-lock.json',import.meta.url))),lockSha256);
 assert.equal(hash(await readFile(new URL('./observe.mjs',import.meta.url))),record.observerSha256);
 assert.equal(hash(await readFile(new URL('../../../../site/ecosystem/quill/run/source/index.js.txt',import.meta.url))),record.sourceSha256);
 const guide='/ecosystem/quill/',run=guide+'run/';
 for(const {embedded,variant}of [{embedded:false,variant:'proof'},{embedded:true,variant:'proof'},{embedded:false,variant:'fault-off'}]){
  const payload=await readFile(new URL('quill/'+variant+'.js',output));assert.equal(hash(payload),record.variants[variant].bundleSha256);
  const context=await browser.newContext({viewport:{width:390,height:844}}),foreign=[],errors=[],bad=[];
  try{
   await context.route('**/*',ecosystemLocalRoute(base,foreign));let intercept=0;await context.route(base+run+'assets/demo.js',r=>{intercept++;return r.fulfill({body:payload,contentType:'text/javascript'})});
   const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
   await p.goto(base+(embedded?guide:run));if(embedded)await p.getByRole('button',{name:'Run example',exact:true}).click();const ui=embedded?await(await p.locator('iframe').elementHandle()).contentFrame():p.mainFrame();
   if(variant==='proof'){await check(ui);console.log('PASS Quill actual source lifecycle and formatted Delta retention',embedded?'guide iframe':'direct');}
   else{await assert.rejects(check(ui),/actual Quill off of owned text-change handler/);const [r]=await ui.evaluate(()=>quillFixture.snapshot());assert.ok(r.handlerAdded&&!r.handlerRemoved&&r.destroyed&&!r.enabled&&!r.holderConnected);console.log('PASS Quill omitted off fault detected despite destroyed disconnected disabled editor');}
   assert.equal(intercept,1);assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  }finally{await context.close()}
 }
}
