// Run only with the actual retained browser qualification payloads, named by
// their existing SHA256 as <digest>.txt. Never manufacture a historical receipt.
// This deliberately emits selected safe exact success excerpts, not the raw log
// or an exhaustive result transcript; existing recordedChecks and artifact
// hashes stay authoritative and are bound to the normalized record.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { receiptClaimDigest,receiptRecordDigest,verifyReceiptClaim,isPublicReceiptExcerpt } from '../content/ecosystem-receipt-contract.mjs';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
function normalizedExcerpts(raw,ids){
  const candidates=[];
  for(const line of raw.toString('utf8').split(/\r?\n/)){
    let value=line.trim();
    // Some earlier recorded receipts contain JSON metadata followed by actual
    // build and browser logs. Read exact success string fields when present.
    const field=value.match(/^"(?:smoke|recordedChecks)":\s*("(?:[^"\\]|\\.)*")\s*,?$/);
    if(field)try{value=JSON.parse(field[1]);}catch{continue;}
    if(isPublicReceiptExcerpt(value)&&!candidates.includes(value))candidates.push(value);
  }
  const selected=[];
  for(const id of ids){
    const matching=candidates.filter(line=>line.toLowerCase().includes(id.toLowerCase()));
    for(const item of [matching[0],matching.at(-1)])if(item&&!selected.includes(item))selected.push(item);
  }
  // Some group receipts identify the example in a preceding heading, not in
  // every success line. Keep a small group-level sample only when needed.
  if(!selected.length)for(const line of candidates.slice(0,4))selected.push(line);
  if(!selected.length)throw new Error('No safe actual success excerpts available for '+ids.join(', '));
  return selected.slice(0,30);
}
export async function normalizeReceipts(receipts, rawDir){
  const groups=new Map();
  for(const [id,receipt] of Object.entries(receipts)){
    if(!digest(receipt.receiptSha256)||!digest(receipt.sourceSetSha256)||!digest(receipt.runTreeSha256)||typeof receipt.recordedChecks!=='string'||!receipt.recordedChecks.startsWith('PASS '))throw new Error('Invalid historical browser receipt for '+id);
    const group=groups.get(receipt.receiptSha256)??{};group[id]=receipt;groups.set(receipt.receiptSha256,group);
  }
  const records={};
  for(const [sourceReceiptSha256,group] of [...groups].sort(([a],[b])=>a.localeCompare(b,'en'))){
    const raw=await readFile(resolve(rawDir,sourceReceiptSha256+'.txt'));
    if(hash(raw)!==sourceReceiptSha256)throw new Error('Historical receipt bytes differ: '+sourceReceiptSha256);
    const entries=Object.entries(group).sort(([a],[b])=>a.localeCompare(b,'en'));
    const record={sourceReceiptSha256,excerpts:normalizedExcerpts(raw,entries.map(([id])=>id)),claims:Object.fromEntries(entries.map(([id,receipt])=>[id,receiptClaimDigest(id,receipt)]))};
    record.recordSha256=receiptRecordDigest(record);records[sourceReceiptSha256]=record;
    for(const [id,receipt] of entries)verifyReceiptClaim(id,receipt,records);
  }
  return records;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  if(process.argv.length!==3)throw new Error('Usage: node scripts/normalize-ecosystem-receipts.mjs <private-raw-receipt-directory>');
  const input=new URL('../content/ecosystem-runnable-evidence.json',import.meta.url);
  const output=new URL('../content/ecosystem-runnable-receipts.json',import.meta.url);
  const receipts=JSON.parse(await readFile(input,'utf8'));
  const records=await normalizeReceipts(receipts,process.argv[2]);
  await writeFile(output,JSON.stringify(records,null,2)+'\n');
  console.log('Verified '+Object.keys(receipts).length+' receipt claims, '+Object.keys(records).length+' exact historical payloads.');
}
