// Rebuild test-only proof from canonical downloaded source and an already
// materialized demo package's exact node_modules. No root dependency required.
// Usage: node .../rebuild.mjs /absolute/path/to/demo/node_modules [output-dir]
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,copyFile,symlink,rm,mkdir} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const home=dirname(fileURLToPath(import.meta.url));
const closure=resolve(process.argv[2]||'');assert.ok(process.argv[2],'Specify exact demo node_modules');
const out=resolve(process.argv[3]||fileURLToPath(new URL('../../../../output/ecosystem-fixtures/chart-js/',import.meta.url)));
const hash=x=>createHash('sha256').update(x).digest('hex');
const pins={marionette:'5.3.0','@mnjs/data':'5.3.0','@mnjs/html':'2.0.0','@mnjs/radio':'5.3.0','@mnjs/utils':'5.3.0','chart.js':'4.6.4','@kurkle/color':'0.6.7',vite:'8.3.2',playwright:'1.63.0'};
for(const [name,version]of Object.entries(pins))assert.equal(JSON.parse(await readFile(join(closure,name,'package.json'),'utf8')).version,version);
const {build}=await import(pathToFileURL(join(closure,'vite/dist/node/index.js')));
const source=await readFile(new URL('../../../../site/ecosystem/chart-js/run/source/index.js.txt',import.meta.url));
const observer=await readFile(join(home,'observe-chart.mjs'));
const temp=await mkdtemp(join(tmpdir(),'chart-js-proof-'));
try{
 await symlink(closure,join(temp,'node_modules'),'dir');
 await writeFile(join(temp,'index.js'),source);
 await writeFile(join(temp,'observe-chart.mjs'),observer);
 await writeFile(join(temp,'fixture-entry.mjs'),"import './observe-chart.mjs';\nimport './index.js';\n");
 const dest=join(temp,'dist');await build({configFile:false,root:temp,logLevel:'warn',define:{'process.env.NODE_ENV':JSON.stringify('production')},build:{lib:{entry:join(temp,'fixture-entry.mjs'),name:'ChartProof',formats:['iife'],fileName:()=> 'proof.js'},outDir:dest,emptyOutDir:true,minify:true,sourcemap:false}});
 const bundle=await readFile(join(dest,'proof.js'));
 await mkdir(out,{recursive:true});await writeFile(join(out,'proof.js'),bundle);
 await writeFile(join(out,'manifest.json'),JSON.stringify({sourceSha256:hash(source),observerSha256:hash(observer),fixtureSha256:hash(bundle),pins},null,2)+'\n');
}finally{await rm(temp,{recursive:true,force:true})}
