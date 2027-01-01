// Website-owned runnable evidence is separate from guide and directory evidence.
// Checked-in PASS receipts are recorded from exact browser fixture composition.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import receipts from './ecosystem-runnable-evidence.json' with { type: 'json' };
import receiptRecords from './ecosystem-runnable-receipts.json' with { type: 'json' };
import { verifyReceiptClaim } from './ecosystem-receipt-contract.mjs';

const siteRoot = new URL('../site/', import.meta.url);
const sha256 = value => createHash('sha256').update(value).digest('hex');
const JSONHash = object => sha256(JSON.stringify(object));
const safePath = path => typeof path === 'string' && /^\/ecosystem\/[a-zA-Z0-9/.@_-]+$/.test(path) &&
  !path.includes('..') && !path.includes('//');

function siteFile(path) {
  if (!safePath(path)) throw new Error('Invalid local runnable evidence URL');
  return new URL(path.slice(1), siteRoot);
}

function fileRecord(name, url, readFile) {
  return { name, url, sha256: sha256(readFile(siteFile(url))) };
}

function runTree(runUrl, readFile) {
  const paths = [];
  function visit(dir) {
    for (const item of readdirSync(siteFile(dir), {withFileTypes:true})) {
      const path = dir + item.name;
      if (item.isDirectory()) visit(path + '/');
      else if (item.isFile()) paths.push(path);
      else throw new Error('Runnable evidence cannot contain links or special files');
    }
  }
  visit(runUrl);
  paths.sort();
  if (!paths.includes(runUrl + 'index.html')) throw new Error('Runnable evidence missing local entrypoint');
  return paths.map(url => ({url,sha256:sha256(readFile(siteFile(url)))}));
}

export function runnableEvidence(id, example, sources, readFile = readFileSync) {
  if (!example) return undefined;
  const receipt = receipts[id];
  if (!receipt || !/^[a-f0-9]{64}$/.test(receipt.receiptSha256) ||
      typeof receipt.recordedChecks !== 'string' || !receipt.recordedChecks.startsWith('PASS ')) {
    throw new Error('Missing actual runnable browser receipt for ' + id);
  }
  const qualificationRecordSha256 = verifyReceiptClaim(id, receipt, receiptRecords);
  const runUrl=example.run;
  if (!/^\/ecosystem\/[a-z0-9-]+\/run\/$/.test(runUrl)) throw new Error('Invalid runnable route');
  const sourceFiles=Object.entries(sources).map(([name,url])=>fileRecord(name,url,readFile));
  const sourceManifest=sourceFiles.find(file=>file.name==='package.json');
  if (!sourceManifest) throw new Error('Runnable source package manifest required');
  const declared=JSON.parse(readFile(siteFile(sourceManifest.url),'utf8'));
  const notice=fileRecord('licenses.txt',runUrl+'licenses.txt',readFile);
  const artifacts=runTree(runUrl,readFile);
  const sourceSetSha256=JSONHash([...sourceFiles].sort((a,b)=>a.url.localeCompare(b.url,'en')));
  const runTreeSha256=JSONHash(artifacts);
  if (receipt.sourceSetSha256 !== sourceSetSha256) throw new Error('Unqualified runnable source changes for ' + id);
  if (receipt.runTreeSha256 !== runTreeSha256) throw new Error('Unqualified runnable artifact changes for ' + id);
  const record={
    schemaVersion:1,
    title:example.title,
    runUrl,
    sourceFiles,
    notices:{url:notice.url,sha256:notice.sha256},
    verification:{
      kind:'browser-tested-example',
      browser:'Chromium 158',
      // The actual authored runtime string comes from pre-existing demo records.
      // The two original examples only have source manifest pins, label separately.
      ...(example.versions?{runtimeText:example.versions}:{declaredSourceDependencies:declared.dependencies}),
      ...(example.build?{buildText:example.build}:{}),
      scopeText:example.description,
      recordedChecks:receipt.recordedChecks,
      // Historical raw receipt reference; the public normalized record is checked above.
      qualificationReceiptSha256:receipt.receiptSha256,
      qualificationRecordSha256,
      sourceSetSha256,
      runTreeSha256,
      limit:'Verification applies only to the linked runnable example, not the guide excerpt, other package versions, every browser or general compatibility.',
    }
  };
  return record;
}
