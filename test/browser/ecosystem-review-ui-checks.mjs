import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';

function channel(v) {
  const n = v / 255;
  return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
}
function contrast(a, b) {
  const luminance = color => color.match(/[\d.]+/g).slice(0,3).map(Number).map(channel).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0);
  const values=[luminance(a),luminance(b)].sort((x,y)=>y-x);
  return (values[0]+.05)/(values[1]+.05);
}
async function borderContrast(locator) {
  const colors=await locator.evaluate(el=>{
    const style=getComputedStyle(el),stage=el.closest('.stage');
    return [style.borderTopColor,style.backgroundColor,stage?getComputedStyle(stage).backgroundColor:'rgb(255, 255, 255)'];
  });
  assert.ok(contrast(colors[0],colors[1])>=3,colors.join(' '));
  assert.ok(contrast(colors[0],colors[2])>=3,colors.join(' '));
}

function checkSyntheticZip(bytes) {
  const entries={};let offset=0;
  for(let i=0;i<2;i++){
    assert.equal(bytes.readUInt32LE(offset),0x04034b50);assert.equal(bytes.readUInt16LE(offset+6)&8,0);
    const method=bytes.readUInt16LE(offset+8),compressed=bytes.readUInt32LE(offset+18),length=bytes.readUInt32LE(offset+22),n=bytes.readUInt16LE(offset+26),extra=bytes.readUInt16LE(offset+28);
    assert.ok(compressed<1024&&length<1024);const name=bytes.subarray(offset+30,offset+30+n).toString(),start=offset+30+n+extra,payload=bytes.subarray(start,start+compressed);
    assert.ok(method===0||method===8);const decoded=method===8?inflateRawSync(payload):payload;assert.equal(decoded.length,length);entries[name]=decoded.toString();offset=start+compressed;
  }
  assert.deepEqual(entries,{'README.txt':'Studio archive','note.txt':'A tiny exported note.'});
}

export async function checkReviewUI({ browser, base, localOnly }) {
  const cases=['a11y-dialog','axe-core','bulma','day-js','date-fns','dompurify','chart-js','ag-grid','tanstack-virtual','fflate'];
  for(const id of cases){
    const p=await browser.newPage({viewport:{width:id==='a11y-dialog'?320:900,height:id==='a11y-dialog'?175:800},colorScheme:'dark',reducedMotion:'reduce',acceptDownloads:true});
    const errors=[],bad=[],requests=[];
    try{
      await localOnly(p);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});p.on('request',r=>requests.push(r.url()));
      await p.goto(base+'/ecosystem/'+id+'/run/');
      if(id==='a11y-dialog'){
        const open=p.getByRole('button',{name:'Keyboard shortcuts'});await open.press('Enter');const close=p.getByRole('button',{name:'Close',exact:true});await close.waitFor();
        const dialog=p.locator('.dialog-content');const measured=await dialog.evaluate(x=>({h:x.getBoundingClientRect().height,scroll:x.scrollHeight,client:x.clientHeight,viewport:innerHeight}));
        assert.ok(measured.h<=measured.viewport-32&&measured.scroll>=measured.client,JSON.stringify(measured));
        assert.equal(await close.evaluate(x=>document.activeElement===x),true);await close.press('Tab');const retire=p.getByRole('button',{name:'Destroy dialog View'});assert.equal(await retire.evaluate(x=>document.activeElement===x),true);
        const visible=await retire.evaluate(x=>{const r=x.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight});assert.ok(visible);await retire.press('Enter');assert.equal(await dialog.count(),0);
        await p.locator('#mount').click();await open.press('Enter');await close.press('Escape');assert.equal(await open.evaluate(x=>document.activeElement===x),true);
      }else if(id==='axe-core'){
        const group=p.getByRole('group',{name:'View lifecycle'});await group.waitFor();assert.equal(await group.getByRole('button',{name:'Mount'}).count(),1);assert.equal(await group.getByRole('button',{name:'Destroy'}).count(),1);
      }else if(id==='bulma'){
        await p.locator('.card').first().waitFor();assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
        const bg=await p.locator('.card').first().evaluate(e=>getComputedStyle(e).backgroundColor);
        assert.ok(contrast(bg,'rgb(0,0,0)')>15,bg);await p.getByRole('button',{name:'Dismiss pickup notice'}).click();assert.equal(await p.getByRole('button',{name:'Show pickup notice'}).evaluate(x=>document.activeElement===x),true);
      }else if(['day-js','date-fns','dompurify'].includes(id)){
        await p.locator('#owner').waitFor();await p.locator('#destroy').waitFor();await borderContrast(p.locator('#destroy'));
        const field=p.locator('.stage select,.stage input').first();await field.waitFor();await borderContrast(field);
        if(id==='dompurify'){const preview=p.locator('#owner[aria-live="polite"]');assert.equal(await preview.count(),1);await p.locator('#format').selectOption('list');assert.deepEqual(await preview.locator('li').allTextContents(),['Read the brief','Sketch an idea']);}
      }else if(id==='chart-js'){
        const summary=p.locator('.chart-summary[aria-live="polite"]');await summary.waitFor();assert.match(await summary.textContent(),/Feb: 8/);
        await p.getByRole('button',{name:'Increase February orders'}).click();await p.waitForFunction(()=>document.querySelector('.chart-summary')?.textContent.includes('Feb: 24'));
        await p.getByRole('button',{name:'Unmount chart',exact:true}).click();assert.equal(await summary.count(),0);await p.getByRole('button',{name:'Mount chart',exact:true}).click();assert.match(await summary.textContent(),/Feb: 24/);
      }else if(id==='ag-grid'){
        const grid=p.getByRole('grid',{name:'Library shelf'});await grid.waitFor();await grid.getByRole('columnheader',{name:'Pages'}).click();
        assert.match(await p.locator('output').textContent(),/Comet, Fern, Atlas/);
        await p.locator('#destroy').click();assert.equal(await grid.count(),0);await p.locator('#mount').click();await grid.waitFor();
      }else if(id==='tanstack-virtual'){
        const expand=p.getByRole('button',{name:'Expand row 1',exact:true}),collapse=p.getByRole('button',{name:'Collapse row 1',exact:true});await expand.waitFor();await expand.press('Enter');await collapse.waitFor();assert.equal(await collapse.getAttribute('aria-expanded'),'true');
        await p.locator('#reverse').click();await p.locator('#viewport').evaluate(e=>e.scrollTop=e.scrollHeight);await collapse.waitFor();assert.equal(await collapse.getAttribute('aria-expanded'),'true');await collapse.press('Enter');await expand.waitFor();
      }else if(id==='fflate'){
        await p.locator('input[name=title]').fill('Studio archive');await p.locator('textarea').fill('A tiny exported note.');await p.getByRole('button',{name:'Create ZIP'}).click();
        const d=p.waitForEvent('download');await p.getByRole('link',{name:/Download ZIP/}).click();const file=await d;checkSyntheticZip(await readFile(await file.path()));
        assert.ok(!requests.some(url=>url.endsWith('style-26caed756aab.css')));await p.locator('#destroy').click();await p.locator('#mount').click();
      }
      assert.deepEqual(errors,[],id);assert.deepEqual(bad,[],id);
      console.log('PASS '+id+' actual targeted accessibility/ownership or dead artifact control, no errors or failed asset requests');
    }finally{await p.close()}
  }
}
