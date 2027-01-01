// Required test-only fixture build, never linked from any downloadable example.
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,symlink,rm,mkdir,realpath} from 'node:fs/promises';
import {resolve,join,dirname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const home=dirname(fileURLToPath(import.meta.url));
const defaultClosure=join(home,'deps','node_modules');
const defaultOut=fileURLToPath(new URL('../../../../output/ecosystem-fixtures/echarts-d3/',import.meta.url));
const hash=x=>createHash('sha256').update(x).digest('hex');
const examples={
 'apache-echarts':{observer:'observe-echarts.mjs',faults:{'fault-dispose':['    chart?.dispose();\n',''],'fault-observer':['    this.observer?.disconnect();\n','']}},
 d3:{observer:'observe-d3.mjs',faults:{'fault-detach':['  region.empty();','  region.detachView();']}},
};
export async function rebuildEChartsD3Fixtures({selected=Object.keys(examples),closure=process.env.MARIONETTE_ECHARTS_D3_FIXTURE_DEPS||defaultClosure,out=defaultOut}={}){
 let modules;try{modules=await realpath(closure)}catch(error){throw new Error('Prepare exact test-only chart closure: npm ci --ignore-scripts --prefix test/browser/fixtures/echarts-d3/deps (or set MARIONETTE_ECHARTS_D3_FIXTURE_DEPS to the already restored exact demo node_modules).',{cause:error})}
 const lockBytes=await readFile(join(home,'deps','package-lock.json')),lock=JSON.parse(lockBytes),pkg=JSON.parse(await readFile(join(home,'deps','package.json'),'utf8'));
 assert.deepEqual(lock.packages[''].dependencies,pkg.dependencies);assert.deepEqual(lock.packages[''].devDependencies,pkg.devDependencies);
 const installed=new Map();
 for(const[key,entry]of Object.entries(lock.packages)){
  if(!key)continue;assert.ok(key.startsWith('node_modules/')&&!key.includes('..'));assert.ok(entry.integrity&&entry.resolved?.startsWith('https://registry.npmjs.org/'));
  const p=resolve(modules,'../',key);let j;try{j=JSON.parse(await readFile(join(p,'package.json'),'utf8'))}catch(error){if(entry.optional&&error.code==='ENOENT')continue;throw new Error('Missing exact fixture package '+key,{cause:error})}
  assert.equal(j.version,entry.version,key);installed.set(await realpath(p),key);
 }
 const{build}=await import(pathToFileURL(join(modules,'vite/dist/node/index.js'))),manifest={lockSha256:hash(lockBytes),examples:{}};
 for(const id of selected){
  const example=examples[id];assert.ok(example,id);
  const source=await readFile(new URL('../../../../site/ecosystem/'+id+'/run/source/index.js.txt',import.meta.url));
  const observer=await readFile(join(home,example.observer));
  const original=source.toString('utf8'),variants={proof:source};
  for(const[name,[line,replacement]]of Object.entries(example.faults)){assert.equal(original.split(line).length,2,'Fault must replace exactly one supported lifecycle operation');variants[name]=Buffer.from(original.replace(line,replacement))}
  const temp=await mkdtemp(join(tmpdir(),'chart-lifecycle-proof-'));try{
   await symlink(modules,join(temp,'node_modules'),'dir');await writeFile(join(temp,example.observer),observer);await writeFile(join(temp,'fixture-entry.mjs'),"import './"+example.observer+"';\nimport './fixture-source.mjs';\n");
   const records={sourceSha256:hash(source),observerSha256:hash(observer),variants:{}};
   for(const[name,bytes]of Object.entries(variants)){
    await writeFile(join(temp,'fixture-source.mjs'),bytes);const dest=join(temp,name+'-dist'),graph=new Set();
    await build({configFile:false,root:temp,logLevel:'warn',define:{'process.env.NODE_ENV':JSON.stringify('production')},plugins:[{name:'verify-exact-fixture-package-graph',generateBundle(_,bundle){for(const item of Object.values(bundle))if(item.type==='chunk')for(const moduleId of Object.keys(item.modules)){const path=moduleId.replace(/^\0/,'').split('?')[0];if(!path.startsWith(modules+sep))continue;let dir=dirname(path);while(dir.startsWith(modules+sep)&&!installed.has(dir))dir=dirname(dir);assert.ok(installed.has(dir),'Fixture imported outside exact lock: '+moduleId);graph.add(installed.get(dir));}}}],build:{lib:{entry:join(temp,'fixture-entry.mjs'),name:'Proof',formats:['iife'],fileName:()=>name+'.js'},outDir:dest,emptyOutDir:true,minify:true,sourcemap:false}});
    const bundle=await readFile(join(dest,name+'.js'));records.variants[name]={sourceSha256:hash(bytes),bundleSha256:hash(bundle),packages:[...graph].sort()};
    await mkdir(join(out,id),{recursive:true});await writeFile(join(out,id,name+'.js'),bundle);
   }
   for(const name of Object.keys(example.faults))assert.deepEqual(records.variants[name].packages,records.variants.proof.packages);
   // D3 aggregator is tree-shaken: verify the exact original runtime license graph, not a guessed umbrella import.
   const expected=JSON.parse(await readFile(new URL('../../../../site/ecosystem/'+id+'/run/licenses.json',import.meta.url),'utf8')).map(({name,version})=>[name,version]).sort();
   const actual=await Promise.all(records.variants.proof.packages.map(async key=>{const j=JSON.parse(await readFile(resolve(modules,'../',key,'package.json'),'utf8'));return[j.name,j.version]}));
   assert.deepEqual(actual.sort(),expected);
   manifest.examples[id]=records;
  }finally{await rm(temp,{recursive:true,force:true})}
 }
 await writeFile(join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');return manifest;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await rebuildEChartsD3Fixtures({...(process.argv[2]?{closure:resolve(process.argv[2])}:{}),...(process.argv[3]?{out:resolve(process.argv[3])}:{})});
