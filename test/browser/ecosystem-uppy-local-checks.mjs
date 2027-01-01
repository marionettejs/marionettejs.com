import assert from 'node:assert/strict';
export async function checkUppyLocal(f,page){
 const count=n=>f.locator('output').filter({hasText:n+' selected'}).waitFor();const button=n=>f.getByRole('button',{name:n,exact:true});
 const files=()=>f.evaluate(()=>window.demoProof.state());
 await count(0);assert.ok(await f.locator('input[type=file]').count()>0);
 assert.equal(await f.locator('[data-uppy-drag-drop-supported]').getAttribute('data-uppy-drag-drop-supported'),'true');
 assert.equal(await f.getByRole('button',{name:/upload/i}).count(),0);
 const chooser=page.waitForEvent('filechooser');await f.getByRole('button',{name:/browse files/i}).click();const selected=await chooser;
 await selected.setFiles({name:'mission.txt',mimeType:'text/plain',buffer:Buffer.from('synthetic mission note')});
 await count(1);assert.deepEqual(await files(),['mission.txt']);
 const dt=await f.evaluateHandle(()=>{const dt=new DataTransfer();dt.items.add(new File(['synthetic orbit note'],'orbit.txt',{type:'text/plain'}));return dt});
 const dashboard=f.locator('[data-uppy-drag-drop-supported]');await dashboard.dispatchEvent('dragover',{dataTransfer:dt});await dashboard.dispatchEvent('drop',{dataTransfer:dt});await dt.dispose();
 await count(2);assert.deepEqual((await files()).sort(),['mission.txt','orbit.txt']);
 await button('Add sample file').press('Enter');await count(3);await button('Add sample file').click();await f.getByText('Sample file is already queued.',{exact:true}).waitFor();assert.deepEqual((await files()).sort(),['mission.txt','orbit.txt','sample.txt']);
 const state=await f.evaluate(()=>window.demoProof.active.uppy.getState());assert.equal(state.totalProgress,0);assert.deepEqual(Object.keys(state.currentUploads),[]);

 await button('Remove file mission.txt').click();await count(2);assert.deepEqual((await files()).sort(),['orbit.txt','sample.txt']);
 await button('Remove files').click();await count(0);await f.getByText('Files removed.',{exact:true}).waitFor();
 await button('Add sample file').click();await count(1);
 await button('Unmount demo').click();assert.equal(await f.locator('.dashboard').count(),0);assert.equal(await f.evaluate(()=>window.demoProof.retired()),true);
 await button('Mount demo').click();await count(0);assert.equal(await f.evaluate(()=>window.demoProof.active!==window.demoProof.prior),true);
 assert.ok(await f.evaluate(()=>document.body.scrollWidth<=innerWidth));

}
