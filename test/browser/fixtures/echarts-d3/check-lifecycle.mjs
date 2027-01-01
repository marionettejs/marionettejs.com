import assert from 'node:assert/strict';
const click=(ui,name)=>ui.getByRole('button',{name,exact:true}).click();
const shown=(ui,text)=>ui.getByText(text,{exact:true}).waitFor();
const snapshot=ui=>ui.evaluate(()=>window.chartFixture.snapshot());
export async function checkEChartsLifecycle(ui){
 await ui.waitForFunction(()=>window.chartFixture?.snapshot().length===1);
 let r=await snapshot(ui);const first=r[0];assert.ok(first.cid&&first.chartId);assert.equal(first.registered,true);assert.equal(first.disposed,false);assert.equal(first.targets,1);assert.equal(first.disconnects,0);assert.deepEqual(first.data,[12,8]);
 await click(ui,'Increase February orders');await shown(ui,'Jan: 12, Feb: 24');r=await snapshot(ui);assert.deepEqual(r[0].data,[12,24]);assert.ok(r[0].updates>first.updates);const updates=r[0].updates;
 await click(ui,'Unmount chart');assert.equal(await ui.locator('.orders-chart').count(),0);r=await snapshot(ui);assert.equal(r[0].destroyed,true);assert.equal(r[0].released,true);assert.equal(r[0].observerReleased,true);assert.equal(r[0].connected,false);
 assert.equal(r[0].disposals,1,'actual ECharts dispose count');assert.equal(r[0].disposed,true);assert.equal(r[0].registered,false);assert.equal(r[0].disconnects,1,'actual ResizeObserver disconnect count');assert.equal(r[0].targets,0);
 const old=r[0].summary;await ui.evaluate(()=>window.chartFixture.editOrders(31));r=await snapshot(ui);assert.equal(r[0].updates,updates);assert.equal(r[0].summary,old);
 await click(ui,'Mount chart');await shown(ui,'Jan: 12, Feb: 31');r=await snapshot(ui);assert.equal(r.length,2);assert.notEqual(r[1].cid,r[0].cid);assert.notEqual(r[1].chartId,r[0].chartId);assert.equal(r[1].registered,true);assert.deepEqual(r[1].data,[12,31]);assert.equal(r[0].updates,updates);
 await click(ui,'Mount chart');assert.equal((await snapshot(ui)).length,2);
 await click(ui,'Increase February orders');await shown(ui,'Jan: 12, Feb: 24');r=await snapshot(ui);assert.deepEqual(r[1].data,[12,24]);assert.equal(r[0].updates,updates);
 await click(ui,'Unmount chart');await click(ui,'Unmount chart');r=await snapshot(ui);assert.deepEqual(r.map(o=>[o.disposals,o.disposed,o.disconnects,o.targets,o.registered]),[[1,true,1,0,false],[1,true,1,0,false]]);
 return r;
}
export async function checkD3Lifecycle(ui){
 await ui.waitForFunction(()=>window.chartFixture?.snapshot().length===1);
 let r=await snapshot(ui);const first=r[0];assert.ok(first.cid&&first.renders>0);assert.deepEqual(first.rows,['Jan: 12','Feb: 8']);assert.equal(first.widths[0],'100%');assert.ok(Math.abs(parseFloat(first.widths[1])-200/3)<0.001);
 await click(ui,'Increase February orders');await shown(ui,'Feb: 24');r=await snapshot(ui);assert.deepEqual(r[0].widths,['50%','100%']);assert.ok(r[0].renders>first.renders);const renders=r[0].renders;
 await click(ui,'Unmount chart');assert.equal(await ui.locator('#stage li').count(),0);r=await snapshot(ui);assert.equal(r[0].connected,false);assert.equal(r[0].destroyed,true,'actual D3 View destroyed, not merely detached');
 const old=r[0].rows;await ui.evaluate(()=>window.chartFixture.editOrders(31));r=await snapshot(ui);assert.equal(r[0].renders,renders,'no stale D3 render after model change');assert.deepEqual(r[0].rows,old);
 await click(ui,'Mount chart');await shown(ui,'Feb: 31');r=await snapshot(ui);assert.equal(r.length,2);assert.notEqual(r[1].cid,r[0].cid);assert.equal(r[1].connected,true);assert.equal(r[0].renders,renders);
 await click(ui,'Mount chart');assert.equal((await snapshot(ui)).length,2);
 await click(ui,'Increase February orders');await shown(ui,'Feb: 24');r=await snapshot(ui);assert.deepEqual(r[1].widths,['50%','100%']);assert.equal(r[0].renders,renders);
 await click(ui,'Unmount chart');await click(ui,'Unmount chart');r=await snapshot(ui);assert.deepEqual(r.map(o=>[o.destroyed,o.connected]),[[true,false],[true,false]]);
 return r;
}
