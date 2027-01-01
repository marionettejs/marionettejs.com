// Test-only equivalent and stronger than former demoProof predicates.
import assert from 'node:assert/strict';
const click=(ui,name)=>ui.getByRole('button',{name,exact:true}).click();
const summary=(ui,text)=>ui.getByText(text,{exact:true}).waitFor();
const snapshot=ui=>ui.evaluate(()=>window.chartFixture.snapshot());
export async function checkChartLifecycle(ui){
  await ui.waitForFunction(()=>window.chartFixture?.snapshot().owners.length===1);
  const first=await snapshot(ui),view=first.owners[0],chart=first.charts[0];
  assert.ok(view.cid);assert.equal(view.chartId,chart.id);assert.equal(chart.registered,true);assert.equal(chart.ctxNull,false);assert.deepEqual(chart.data,[12,8]);assert.equal(chart.destroys,0);
  await click(ui,'Increase February orders');await summary(ui,'Jan: 12, Feb: 24');
  let after=await snapshot(ui);assert.deepEqual(after.charts[0].data,[12,24]);assert.ok(after.charts[0].updates>chart.updates,'actual Chart update');const updates=after.charts[0].updates;
  await click(ui,'Unmount chart');assert.equal(await ui.locator('#stage canvas').count(),0);
  after=await snapshot(ui);assert.equal(after.owners[0].destroyed,true);assert.equal(after.owners[0].chartId,null);
  assert.equal(after.charts[0].destroys,1,'actual Chart.destroy count');
  assert.equal(after.charts[0].ctxNull,true,'old chart context released');
  assert.equal(after.charts[0].registered,false,'old chart registry entry removed');
  const oldSummary=after.owners[0].summary;
  await ui.evaluate(()=>window.chartFixture.editOrders(31));after=await snapshot(ui);
  assert.equal(after.charts[0].updates,updates,'no stale chart update on retired model change');
  assert.equal(after.owners[0].summary,oldSummary,'no stale DOM mutation');
  await click(ui,'Mount chart');await summary(ui,'Jan: 12, Feb: 31');
  after=await snapshot(ui);assert.equal(after.owners.length,2);assert.notEqual(after.owners[0].cid,after.owners[1].cid);assert.notEqual(after.charts[0].id,after.charts[1].id);assert.equal(after.charts[1].registered,true);assert.deepEqual(after.charts[1].data,[12,31]);assert.equal(after.charts[0].updates,updates);
  await click(ui,'Mount chart');assert.equal((await snapshot(ui)).owners.length,2,'double mount idempotent');
  await click(ui,'Increase February orders');await summary(ui,'Jan: 12, Feb: 24');
  after=await snapshot(ui);assert.deepEqual(after.charts[1].data,[12,24]);assert.equal(after.charts[0].updates,updates);
  await click(ui,'Unmount chart');await click(ui,'Unmount chart');
  after=await snapshot(ui);assert.deepEqual(after.charts.map(c=>[c.destroys,c.ctxNull,c.registered]),[[1,true,false],[1,true,false]]);
  await click(ui,'Mount chart');await summary(ui,'Jan: 12, Feb: 24');after=await snapshot(ui);
  assert.equal(new Set(after.owners.map(v=>v.cid)).size,3);assert.equal(new Set(after.charts.map(c=>c.id)).size,3);
  assert.deepEqual(after.charts[2].data,[12,24]);
  await click(ui,'Unmount chart');after=await snapshot(ui);
  assert.deepEqual(after.charts.map(c=>[c.destroys,c.ctxNull,c.registered]),[[1,true,false],[1,true,false],[1,true,false]]);
  return after;
}
