import assert from 'node:assert/strict';
export async function checkXStateWorkflow(f,page){
 const status=t=>f.locator('output').filter({hasText:t}).waitFor();const button=n=>f.getByRole('button',{name:n,exact:true});
 await status('Ready to send');await button('Send postcard').press('Enter');await status('Rocket en route');assert.equal(await button('Cancel').evaluate(e=>e.ownerDocument.activeElement===e),true);assert.equal(await button('Send postcard').isDisabled(),true);
 await button('Cancel').press('Enter');await status('Delivery cancelled');assert.equal(await button('Send postcard').evaluate(e=>e.ownerDocument.activeElement===e),true);await page.waitForTimeout(1720);await status('Delivery cancelled');

 await f.getByRole('checkbox',{name:'Simulate an engine fault'}).check();await button('Send postcard').click();await status('Rocket offline');
 await f.getByRole('checkbox',{name:'Simulate an engine fault'}).uncheck();await button('Retry delivery').click();await status('Postcard delivered');
 await button('New postcard').click();await status('Ready to send');
 await f.evaluate(()=>{window.retired=window.demo.active;window.oldActor=window.retired.actor;window.retired.render();});
 await button('Send postcard').click();await status('Rocket en route');await button('Unmount demo').click();assert.equal(await f.locator('output').count(),0);
 assert.equal(await f.evaluate(()=>window.retired.isDestroyed()&&window.retired.actor===undefined&&window.oldActor.getSnapshot().status==='stopped'),true);
 await page.waitForTimeout(1720);
 await button('Mount demo').click();await status('Ready to send');assert.equal(await f.evaluate(()=>window.demo.active!==window.retired),true);
 await button('Send postcard').click();await status('Postcard delivered');assert.equal(await f.evaluate(()=>window.demo.active.actor.getSnapshot().value),'sent');

}
export async function checkGridStackDashboard(f,page){
 const loc=id=>f.locator('[gs-id="'+id+'"]');
 const layout=()=>f.evaluate(()=>[...document.querySelectorAll('[gs-id]')].map(el=>({id:el.getAttribute('gs-id'),x:Number(el.getAttribute('gs-x')??0),y:Number(el.getAttribute('gs-y')??0),w:Number(el.getAttribute('gs-w')??1),h:Number(el.getAttribute('gs-h')??1)})).sort((a,b)=>a.id.localeCompare(b.id)));
 const button=n=>f.getByRole('button',{name:n,exact:true});
 await f.locator('output').filter({hasText:'Moon: column 1'}).waitFor();
 const before=await layout();assert.equal(before.length,3);
 const cell=(await f.locator('.grid-stack').boundingBox()).width/4;assert.ok(cell>30);
 const tile=loc('moon').locator('.tile-handle');await tile.hover();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const box=await tile.boundingBox();assert.ok(box);
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+cell,box.y+box.height/2,{steps:10});await page.mouse.up();
 await f.waitForFunction(()=>Number(document.querySelector('[gs-id=moon]').getAttribute('gs-x'))===1);
 await f.locator('output').filter({hasText:'Moon: column 2'}).waitFor();
 const afterDrag=await layout();
 const handle=loc('moon').locator('.ui-resizable-e');await handle.waitFor({state:'visible'});
 await handle.hover();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const h=await handle.boundingBox();assert.ok(h);
 await page.mouse.move(h.x+h.width/2,h.y+h.height/2);await page.mouse.down();await page.mouse.move(h.x+h.width/2+cell,h.y+h.height/2,{steps:10});await page.mouse.up();
 await f.waitForFunction(()=>Number(document.querySelector('[gs-id=moon]').getAttribute('gs-w'))===2);
 const afterResize=await layout();await f.locator('output').filter({hasText:'width 2'}).waitFor();
 await f.getByRole('combobox',{name:'Tile to move or resize'}).selectOption('beacon');
 const pos=(await layout()).find(t=>t.id==='beacon');
 await button('Move selected tile left').press('Enter');const moved=(await layout()).find(t=>t.id==='beacon');assert.equal(moved.x,pos.x-1);
 await button('Wider').press('Enter');const resized=(await layout()).find(t=>t.id==='beacon');assert.equal(resized.w,moved.w+1);
 const retained=await layout();assert.equal(await f.evaluate(()=>window.demo===undefined),true);
 await f.locator('output').filter({hasText:'Beacon:'}).waitFor();
 await button('Destroy').click();assert.equal(await f.locator('.grid-stack').count(),0);
 assert.equal(await f.locator('.grid-stack-placeholder').count(),0);
 await button('Mount').click();await f.locator('output').filter({hasText:'Moon: column 1'}).waitFor();assert.deepEqual(await layout(),before);
 assert.ok(await f.evaluate(()=>document.body.scrollWidth<=innerWidth));

}
