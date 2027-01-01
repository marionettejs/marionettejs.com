import assert from 'node:assert/strict';
const mount=ui=>ui.locator('#mount'),destroy=ui=>ui.locator('#destroy');
const shown=(ui,text)=>ui.getByText(text,{exact:true}).waitFor();
const normalize=el=>getComputedStyle(el).backgroundColor;
async function layout(ui,page,selector){
 const start=page.viewportSize();
 await page.setViewportSize({width:1440,height:950});
 await ui.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const actualWidth=await ui.evaluate(()=>innerWidth);
 const wide=await ui.locator(selector).evaluateAll(a=>a.map(el=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,w:el.getBoundingClientRect().width})));
 assert.equal(wide.length,2);
 // Canonical guide content may cap the embedded frame below library desktop breakpoint.
 if(actualWidth>=769)assert.ok(wide[1].x>wide[0].x+50,'actual wide responsive columns side by side');
 else assert.ok(wide[1].y>wide[0].y+20,'actual frame below breakpoint stacks columns');
 console.log('LAYOUT actual inner width',actualWidth,JSON.stringify(wide));
 await page.setViewportSize({width:320,height:950});
 await ui.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const narrow=await ui.locator(selector).evaluateAll(a=>a.map(el=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,w:el.getBoundingClientRect().width})));
 assert.ok(narrow[1].y>narrow[0].y+20,'actual responsive columns stack');
 assert.ok(await ui.locator('body').evaluate(e=>e.scrollWidth<=innerWidth+1),'no narrow overflow');
 await page.setViewportSize(start);
}
export async function checkBulmaShowcase(ui,page){
 await shown(ui,'View mounted');
 const cards=ui.locator('.card');assert.equal(await cards.count(),2);
 const tags=await ui.locator('.tag').evaluateAll(a=>a.map(el=>getComputedStyle(el).backgroundColor));assert.notEqual(tags[0],tags[1],'actual Bulma tag state colors');
 await layout(ui,page,'.card');
 const message=ui.locator('.message'),dismiss=ui.getByRole('button',{name:'Dismiss pickup notice',exact:true}),restore=ui.getByRole('button',{name:'Show pickup notice',exact:true});
 await shown(ui,'Pickup ready');const old=await dismiss.elementHandle();const body=await message.elementHandle();
 assert.notEqual(await message.locator('.message-header').evaluate(normalize),'rgba(0, 0, 0, 0)','real Bulma message background');
 await dismiss.press('Enter');assert.equal(await message.count(),0);assert.equal(await body.evaluate(el=>el.isConnected),false);assert.ok(await restore.evaluate(el=>el===document.activeElement));
 await restore.press('Enter');await message.waitFor();assert.ok(await dismiss.evaluate(el=>el===document.activeElement));assert.ok(await old.evaluate(el=>el!==document.querySelector('.delete')),'new notice has different actual button identity');
 await old.evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));assert.equal(await message.count(),1,'retired child cannot dismiss new message');
 await destroy(ui).click();assert.equal(await cards.count(),0);assert.ok(await mount(ui).evaluate(el=>el===document.activeElement));await mount(ui).click();await shown(ui,'Pickup ready');
 assert.equal(await cards.count(),2);await dismiss.click();assert.equal(await message.count(),0);await restore.click();await message.waitFor();
}
export async function checkDaisyShowcase(ui,page){
 await shown(ui,'View mounted');await shown(ui,'1 of 2 packed');
 const box=ui.getByRole('checkbox',{name:'Pack the charger',exact:true}),theme=ui.getByRole('button',{name:'Night theme',exact:true}),scope=ui.locator('[data-theme]'),badge=ui.locator('.badge'),progress=ui.getByRole('progressbar',{name:'Packing progress'});
 assert.equal(await scope.getAttribute('data-theme'),'light');assert.equal(await box.isChecked(),false);assert.equal(await progress.getAttribute('value'),'50');assert.equal(await theme.getAttribute('aria-pressed'),'false');
 const light=await scope.evaluate(normalize),beforeBadge=await badge.evaluate(normalize),old=await box.elementHandle(),themeNode=await theme.elementHandle();
 await box.press('Space');await shown(ui,'2 of 2 packed');assert.equal(await progress.getAttribute('value'),'100');await shown(ui,'Ready');assert.ok(await box.isChecked());
 assert.notEqual(await badge.evaluate(normalize),beforeBadge);assert.ok(await old.evaluate(el=>el===document.querySelector('.pack-item')&&el===document.activeElement),'native checkbox identity and keyboard focus retained');
 await theme.press('Enter');assert.equal(await scope.getAttribute('data-theme'),'night');assert.equal(await theme.getAttribute('aria-pressed'),'true');assert.notEqual(await scope.evaluate(normalize),light,'actual daisyUI theme background');
 assert.ok(await themeNode.evaluate(el=>el===document.querySelector('.theme-toggle')&&el===document.activeElement));assert.ok(await box.isChecked());assert.equal(await progress.getAttribute('value'),'100');
 await box.press('Space');await shown(ui,'1 of 2 packed');assert.equal(await progress.getAttribute('value'),'50');
 await destroy(ui).click();assert.equal(await scope.count(),0);assert.equal(await old.evaluate(el=>el.isConnected),false);assert.ok(await mount(ui).evaluate(el=>el===document.activeElement));
 await mount(ui).click();assert.equal(await scope.getAttribute('data-theme'),'light');assert.equal(await box.isChecked(),false);await shown(ui,'1 of 2 packed');
 await old.evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));});assert.equal(await box.isChecked(),false);assert.equal(await progress.getAttribute('value'),'50');
}
export async function checkBootstrapShowcase(ui,page){
 await shown(ui,'View mounted');const cards=ui.locator('.card');assert.equal(await cards.count(),2);
 await layout(ui,page,'.card');
 const first=cards.nth(0),second=cards.nth(1);
 const tab=(card,name)=>card.getByRole('tab',{name,exact:true});
 const overview=tab(first,'Overview'),pickup=tab(first,'Pickup'),secondOverview=tab(second,'Overview'),secondPickup=tab(second,'Pickup');
 assert.equal(await overview.getAttribute('aria-selected'),'true');assert.equal(await secondOverview.getAttribute('aria-selected'),'true');
 assert.notEqual(await pickup.getAttribute('aria-controls'),await secondPickup.getAttribute('aria-controls'),'each card owns unique Bootstrap pane IDs');
 await pickup.click();assert.equal(await pickup.getAttribute('aria-selected'),'true');assert.equal(await overview.getAttribute('aria-selected'),'false');assert.ok(await first.getByText('Front desk, shelf A.',{exact:true}).isVisible());assert.equal(await secondOverview.getAttribute('aria-selected'),'true');assert.equal(await second.getByText('Collection desk, shelf B.',{exact:true}).isVisible(),false);
 await pickup.press('ArrowLeft');assert.equal(await overview.getAttribute('aria-selected'),'true');assert.ok(await overview.evaluate(el=>el===document.activeElement));
 await secondOverview.press('ArrowRight');assert.equal(await secondPickup.getAttribute('aria-selected'),'true');assert.ok(await secondPickup.evaluate(el=>el===document.activeElement));assert.ok(await second.getByText('Collection desk, shelf B.',{exact:true}).isVisible());assert.equal(await overview.getAttribute('aria-selected'),'true');
 const help=first.getByRole('button',{name:'Pickup help',exact:true});const oldTab=await overview.elementHandle(),oldHelp=await help.elementHandle(),oldPane=await pickup.getAttribute('aria-controls');
 await help.focus();await ui.getByRole('tooltip').waitFor();assert.equal(await ui.getByRole('tooltip').textContent(),'Bring your library card');
 await destroy(ui).evaluate(el=>el.click());assert.equal(await ui.getByRole('tooltip').count(),0);assert.equal(await cards.count(),0);assert.equal(await oldTab.evaluate(el=>el.isConnected),false);assert.ok(await mount(ui).evaluate(el=>el===document.activeElement));
 await mount(ui).click();await shown(ui,'View mounted');assert.notEqual(await pickup.getAttribute('aria-controls'),oldPane);assert.equal(await overview.getAttribute('aria-selected'),'true');assert.equal(await secondOverview.getAttribute('aria-selected'),'true');
 await oldTab.evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})));await oldHelp.evaluate(el=>el.dispatchEvent(new FocusEvent('focusin',{bubbles:true})));
 assert.equal(await ui.getByRole('tooltip').count(),0);assert.equal(await overview.getAttribute('aria-selected'),'true');assert.equal(await secondOverview.getAttribute('aria-selected'),'true');
 await pickup.click();assert.equal(await pickup.getAttribute('aria-selected'),'true');
}
