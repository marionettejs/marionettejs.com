import { checkReviewUI } from './ecosystem-review-ui-checks.mjs';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { runnableExampleIds } from '../../content/ecosystem-examples.mjs';
import { recipes } from '../../content/ecosystem-recipes.mjs';
import { checkWave1Demo } from './ecosystem-wave1-demo-checks.mjs';
import { checkWave3Demos } from './ecosystem-wave3-demo-checks.mjs';
import { checkWave4Demos } from './ecosystem-wave4-demo-checks.mjs';
import { checkWave12Demos } from './ecosystem-wave12-demo-checks.mjs';
import { checkWave17Demos } from './ecosystem-wave17-demo-checks.mjs';
import { checkWave27Demos } from './ecosystem-wave27-demo-checks.mjs';
import { checkThreeDemos } from './ecosystem-three-demo-checks.mjs';
import { checkEightDemos } from './ecosystem-eight-demo-checks.mjs';
import { checkRouterJQueryDemos } from './ecosystem-router-jquery-checks.mjs';
import { checkRunnableExamples } from './ecosystem-runnable-checks.mjs';
import entries from '../../content/ecosystem.json' with { type: 'json' };

const visibleEntries = entries.filter(row => !['marionette','mnjs-adapters'].includes(row.id));
const matchesCategory = (row, category) => (row.categories ?? [row.category]).includes(category);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export async function checkEcosystemDetails({ browser, base, localOnly, screenshotDir = 'output/playwright', includeWave27 = true, includeWave17 = true, includeWave12 = true, includeWave4 = true, includeWave3 = true, includeWave1 = true }) {
  await mkdir(screenshotDir, { recursive: true });
  const names = recipes.map(recipe => entries.find(entry => entry.id === recipe.packageId)?.name || recipe.name || 'Better Auth');
  const dynamic = await browser.newPage({ viewport: { width:1440, height:900 }, reducedMotion:'reduce' });
  await localOnly(dynamic);
  await dynamic.context().grantPermissions(['clipboard-read','clipboard-write'], {origin:new URL(base).origin});
  const errors = [];
  dynamic.on('pageerror', error => errors.push(error.message));
  const unsolicited=[];
  dynamic.on('request', request => { if(new URL(request.url()).origin!==new URL(base).origin) unsolicited.push(request.url()); });
  await dynamic.goto(base + '/ecosystem/');
  const search = dynamic.getByRole('searchbox', {name:'Search the ecosystem'});
  await search.waitFor();
  const visibleCards=dynamic.locator('[data-ecosystem-card]:visible');
  assert.equal(await visibleCards.count(),visibleEntries.length);
  assert.equal(await dynamic.locator('[data-status],.ecosystem-status').count(),0);
  const categoryNames=await (await dynamic.request.get(base+'/ecosystem/catalog.json')).json();
  assert.deepEqual(categoryNames.entries,entries); assert.equal(categoryNames.details.length,recipes.length);
  for(const category of categoryNames.categories.filter(cat=>visibleEntries.some(row=>matchesCategory(row,cat.id)))){
    const control=dynamic.locator('[data-ecosystem-category="'+category.id+'"]');await control.press('Enter');
    assert.equal(await visibleCards.count(),visibleEntries.filter(row=>matchesCategory(row,category.id)).length);
    assert.equal(await control.getAttribute('aria-current'),'true');
  }
  await dynamic.locator('[data-ecosystem-category="all"]').press('Enter');
  for(const [query,id] of [['PDF.js','pdf-js'],['Mermaid','mermaid'],['Ky','ky'],['fflate','fflate'],['libphonenumber-js','libphonenumber-js']]){
    await search.fill(query);
    assert.ok(await dynamic.locator('[data-ecosystem-id="'+id+'"]').isVisible(),id);
    assert.equal(new URL(dynamic.url()).searchParams.get('q'),query);
  }
  await dynamic.getByRole('button',{name:'Reset',exact:true}).press('Enter');assert.equal(await visibleCards.count(),visibleEntries.length);
  const nav=dynamic.getByRole('navigation',{name:'Main navigation'});
  for(const width of [1524,1024,900,810,780,762,760,700,430,390,320]){
    await dynamic.setViewportSize({width,height:844});
    const geometry=await nav.locator('a').evaluateAll(links=>links.map(a=>({text:a.textContent.trim(),rect:a.getBoundingClientRect().toJSON(),shown:getComputedStyle(a).display!=='none',whiteSpace:getComputedStyle(a).whiteSpace,lineHeight:parseFloat(getComputedStyle(a).lineHeight)})));
    assert.equal(geometry.length,6);
    assert.deepEqual(geometry.map(x=>x.text),['Why','Docs','Demos','Ecosystem','News','GitHub']);
    assert.ok(geometry.every(x=>x.shown&&x.rect.width>0&&x.rect.left>=0&&x.rect.right<=width&&x.whiteSpace==='nowrap'));
    if(width>760) assert.ok(geometry.every(x=>Math.abs(x.rect.top-geometry[0].rect.top)<5));
    assert.ok(await dynamic.locator('body').evaluate(el=>el.scrollWidth<=innerWidth),'header overflow '+width);
    if([762,390].includes(width))await dynamic.screenshot({path:screenshotDir+'/header-'+width+'.png'});
  }
  await dynamic.setViewportSize({width:1440,height:900});
  const firstLink=nav.getByRole('link',{name:'Why',exact:true});await firstLink.focus();
  for(const name of ['Docs','Demos','Ecosystem','News','GitHub']){await dynamic.keyboard.press('Tab');assert.ok(await nav.getByRole('link',{name,exact:true}).evaluate(el=>document.activeElement===el));}
  await search.fill('Zag');
  await dynamic.getByRole('link',{name:'View guide for Zag',exact:true}).click();
  await dynamic.waitForURL('**/ecosystem/zag/');
  assert.equal(await dynamic.getByRole('heading',{level:1,name:'Zag',exact:true}).count(),1);
  await dynamic.goBack();
  await search.waitFor();
  assert.equal(await search.inputValue(),'Zag','browser history restores the exact query');
  assert.equal(new URL(dynamic.url()).searchParams.get('q'),'Zag');
  const catalog = await (await dynamic.request.get(base+'/ecosystem/catalog.json')).json();
  assert.deepEqual(catalog.entries,entries);
  assert.deepEqual(catalog.details.map(row=>row.url),recipes.map(recipe=>recipe.detailUrl));

  const sampledCategories=new Set();
  for (let i=0;i<recipes.length;i++) {
    const recipe=recipes[i];
    await dynamic.goto(base+recipe.detailUrl);
    assert.equal(await dynamic.locator('.ecosystem-run-button').count(),runnableExampleIds.includes(recipe.id)?1:0);
    assert.equal(await dynamic.locator('.ecosystem-stackblitz-form').count(),0);
    const evidence=dynamic.locator('#evidence');
    const summary=evidence.locator('summary');
    assert.equal(await evidence.evaluate(el=>el.open),false);
    assert.ok(await summary.isVisible());assert.equal(await evidence.locator('p').first().isVisible(),false);
    await summary.focus();await summary.press('Enter');
    assert.equal(await evidence.evaluate(el=>el.open),true);assert.ok(await evidence.locator('p').last().isVisible());
    assert.ok((await evidence.innerText()).includes(recipe.limit));assert.ok((await evidence.innerText()).includes(recipe.tested));
    await summary.press('Space');assert.equal(await evidence.evaluate(el=>el.open),false);
    assert.ok(await summary.evaluate(el=>document.activeElement===el));

    const md=await dynamic.request.get(base+recipe.detailUrl+'guide.md'); assert.ok(md.ok()); assert.ok((await md.text()).includes(recipe.code));
    await dynamic.getByRole('heading',{level:1,name:names[i],exact:true}).waitFor();
    const category=entries.find(entry=>entry.id===recipe.packageId)?.category;
    const full=i<24 || !sampledCategories.has(category); sampledCategories.add(category);
    await dynamic.setViewportSize({width:1440,height:900});
    if(full) await dynamic.screenshot({path:screenshotDir+'/ecosystem-detail-'+recipe.id+'-desktop.png'});
    assert.equal(await dynamic.locator('[data-status]').count(),0);
    assert.equal(await dynamic.getByRole('heading',{name:'Versions and license'}).count(),0);
    assert.equal(await dynamic.getByRole('link',{name:'License information'}).count(),1);
    if(recipe.code.includes('View.extend(')){
      const snippet=await dynamic.locator('#'+recipe.id+'-example').textContent();
      assert.match(snippet,/import\s+\{[^}]*\bView\b[^}]*\}\s+from 'marionette';/);
      assert.doesNotMatch(snippet,/mn\.View|Marionette\.View/);
    }
    if(!full) { assert.ok(await dynamic.locator('#'+recipe.id+'-example').isVisible()); continue; }
    const install=dynamic.getByRole('button',{name:'Copy installation command',exact:true});
    await install.waitFor(); await install.click();
    assert.equal(await dynamic.evaluate(()=>navigator.clipboard.readText()),recipe.install);
    assert.ok(await dynamic.getByText('Copied',{exact:true}).isVisible());
    const example=dynamic.getByRole('button',{name:'Copy usage example',exact:true});
    await example.click();
    assert.equal(await dynamic.evaluate(()=>navigator.clipboard.readText()),recipe.code);
    assert.ok(await dynamic.locator('#'+recipe.id+'-example [class^="syntax-"]').count()>0);
    const color=await dynamic.locator('#'+recipe.id+'-example [class^="syntax-"]').first().evaluate(node=>getComputedStyle(node).color);
    const plain=await dynamic.locator('#'+recipe.id+'-example').evaluate(node=>getComputedStyle(node).color);
    assert.notEqual(color,plain,'syntax color is actually visible');
    if(recipe.id==='virtual'){
      await dynamic.getByRole('button',{name:'Copy controller options',exact:true}).click();
      assert.match(await dynamic.evaluate(()=>navigator.clipboard.readText()),/key: row => row.id/);
    }
    if(recipe.source){
      const source=await dynamic.request.get(base+recipe.source.url);
      assert.ok(source.ok());
      const expected=recipe.id==='zag'?'be64a9133ff63771294d242998023c9879821461c45214b3c948dfdeac72791d':'cecf14e14a7ea2bbb6626f759ab1fb6776c1167531eb76e84ffcf57a5dd3ebee';
      const raw=await source.text();
      assert.equal(digest(Buffer.from(raw)),expected);
      const full=dynamic.locator('#'+recipe.id+'-helper');
      assert.equal(await full.textContent(),raw);
      assert.ok(await full.locator('[class^="syntax-"]').count()>0);
      const codeColor=await full.locator('[class^="syntax-"]').first().evaluate(node=>getComputedStyle(node).color);
      assert.notEqual(codeColor,await full.evaluate(node=>getComputedStyle(node).color));
      await dynamic.getByRole('button',{name:'Copy full helper source',exact:true}).click();
      assert.equal(await dynamic.evaluate(()=>navigator.clipboard.readText()),raw);
      await dynamic.locator('#helper-source').scrollIntoViewIfNeeded();
      await dynamic.screenshot({path:screenshotDir+'/ecosystem-helper-'+recipe.id+'.png'});
    }
    for(const width of [1440,1024,768,430,390,320]){
      await dynamic.setViewportSize({width,height:844});
      assert.ok(await dynamic.locator('body').evaluate(el=>el.scrollWidth<=innerWidth),recipe.id+' overflow '+width);
      if(width===390){await dynamic.evaluate(()=>window.scrollTo(0,0));await dynamic.screenshot({path:screenshotDir+'/ecosystem-detail-'+recipe.id+'-mobile.png'});}
    }
    await dynamic.setViewportSize({width:1440,height:900});
    await dynamic.locator('#usage').scrollIntoViewIfNeeded();
    if(i===1)await dynamic.screenshot({path:screenshotDir+'/ecosystem-detail-virtual-usage.png'});
  }
  // Read denied clipboard errors deterministically without an actual external access.
  await dynamic.goto(base+'/ecosystem/better-auth/');
  await dynamic.evaluate(()=>Object.defineProperty(navigator.clipboard,'writeText',{value:async()=>{throw new Error('unavailable')}}));
  await dynamic.getByRole('button',{name:'Copy installation command',exact:true}).click();
  await dynamic.getByText('Select the code to copy manually.',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  // The shared shell loads Context7 analytics and chat; localOnly intercepts both without egress.
  assert.ok(unsolicited.every(url=>['https://context7.com/docs7-analytics.js','https://context7.com/widget.js'].includes(url)),'no unrelated external requests before explicit launch');
  await dynamic.close();

  const noJS=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844},reducedMotion:'reduce'});
  await localOnly(noJS);
  await noJS.goto(base+'/ecosystem/');
  await noJS.getByRole('link',{name:'View guide for Zag',exact:true}).click();
  await noJS.waitForURL('**/ecosystem/zag/');
  assert.ok(await noJS.locator('#zag-install').isVisible());
  assert.equal(await noJS.getByRole('button',{name:'Copy installation command'}).count(),0);
  await noJS.getByRole('link',{name:'Headless UI',exact:true}).click();
  await noJS.waitForURL('**/ecosystem/?category=headless-ui#category-headless-ui');
  assert.equal(await noJS.locator('[data-ecosystem-card]:visible').count(),visibleEntries.length);
  await noJS.getByRole('link',{name:'View guide for TanStack Virtual',exact:true}).click();
  await noJS.waitForURL('**/ecosystem/tanstack-virtual/');
  assert.ok(await noJS.getByRole('heading',{level:1,name:'TanStack Virtual'}).isVisible());
  await noJS.goto(base+'/ecosystem/recipes/#virtual');
  assert.equal(await noJS.locator('pre,code').count(),0);
  await noJS.locator('#better-auth').getByRole('heading',{name:recipes[2].title,exact:true}).getByRole('link').click();
  await noJS.waitForURL('**/ecosystem/better-auth/');
  await noJS.locator('#evidence summary').click();
  assert.ok(await noJS.getByText('No version-pinned Marionette/Better Auth runtime fixture',{exact:false}).isVisible());
  assert.equal(await noJS.getByRole('heading',{name:'Versions and license'}).count(),0);
  assert.equal(await noJS.locator('[data-status]').count(),0);
  for (const recipe of recipes) {
    await noJS.goto(base + '/ecosystem/recipes/#' + recipe.id);
    await noJS.locator('#' + recipe.id).getByRole('heading', {name:recipe.title,exact:true}).getByRole('link').click();
    await noJS.waitForURL('**' + recipe.detailUrl);
    assert.ok(await noJS.locator('#' + recipe.id + '-install').isVisible());
    assert.equal(await noJS.getByRole('button',{name:'Copy installation command'}).count(),0);
    assert.equal(await noJS.getByRole('heading',{name:'Versions and license'}).count(),0);
    const disclosure=noJS.locator('#evidence');
    assert.equal(await disclosure.getAttribute('open'),null);
    await noJS.getByRole('link',{name:'Evidence and limits',exact:true}).first().click();
    await noJS.waitForURL('**'+recipe.detailUrl+'#evidence');
    assert.ok(await disclosure.locator('summary').isVisible());
    await disclosure.locator('summary').click();
    assert.ok(await disclosure.getAttribute('open')!==null);
    assert.ok(await disclosure.locator('p').last().isVisible());
    await disclosure.locator('summary').click();assert.equal(await disclosure.getAttribute('open'),null);

    if(recipe.source) { const raw=await (await noJS.request.get(base+recipe.source.url)).text(); assert.equal(await noJS.locator('#'+recipe.id+'-helper').textContent(),raw); assert.ok(await noJS.locator('#'+recipe.id+'-helper').isVisible()); assert.equal(await noJS.getByRole('button',{name:'Copy full helper source'}).count(),0); }
  }
  await noJS.close();

  await checkRunnableExamples({browser,base,screenshotDir});
  await checkEightDemos({browser,base});
  await checkThreeDemos({browser,base});
  if(includeWave27) await checkWave27Demos({browser,base});
  if(includeWave17) await checkWave17Demos({browser,base});
  if(includeWave12) await checkWave12Demos({browser,base});
  if(includeWave4) await checkWave4Demos({browser,base});
  if(includeWave3) await checkWave3Demos({browser,base});
  if(includeWave1) await checkWave1Demo({browser,base});
  await checkRouterJQueryDemos({browser,base});
  await checkReviewUI({ browser, base, localOnly });
  console.log(`PASS individual guides: exact accessible copy/status/fallback, visible syntax colors, ${visibleEntries.length} unique visible records, functional category facets and searches, preserved filter history, ${recipes.length} direct routes and old recipe anchors; original 24 and category samples exercised in depth, source SHA256, no-JS navigation, desktop/mobile overflow checks.`);
}
