// A checked-in normalized receipt is a retained evidence record, not an
// attestation that tests ran in this build. Raw historical payloads are retained
// privately; only vetted, bounded excerpts and exact claim digests are public.
import { createHash } from 'node:crypto';
const hash = value => createHash('sha256').update(value).digest('hex');
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);

// Public excerpts may not contain URLs, machine-local paths or addresses.
export const isPublicReceiptExcerpt = line=>typeof line==='string'&&/^(PASS |GREEN )/.test(line)&&line.length<=500&&
  !/(?:\b[a-z][a-z0-9+.-]*:\/\/|\b(?:https?|ftp|file):|\/\/|(?:^|[\s"\x27(=\[])\/(?=\S)|[A-Za-z]:[\\/]|\\\\|\b(?:\d{1,3}\.){3}\d{1,3}\b|(?:[0-9a-f]{0,4}:){2,}[0-9a-f:]*|@[^\s]+\.[A-Za-z]{2,}\b)/i.test(line);

export function receiptClaimDigest(id, receipt) {
  return hash(JSON.stringify([id, receipt.receiptSha256, receipt.sourceSetSha256, receipt.runTreeSha256, receipt.recordedChecks]));
}
export function receiptRecordDigest(receipt) {
  const { sourceReceiptSha256, excerpts, claims } = receipt;
  return hash(JSON.stringify({sourceReceiptSha256, excerpts, claims:Object.fromEntries(Object.entries(claims).sort(([a],[b])=>a.localeCompare(b,'en')))}));
}
export function verifyReceiptClaim(id, receipt, records) {
  const record = records[receipt.receiptSha256];
  if (!record || record.sourceReceiptSha256 !== receipt.receiptSha256 || !digest(record.recordSha256) ||
      !Array.isArray(record.excerpts) || record.excerpts.length < 1 || record.excerpts.length > 30 ||
      !record.excerpts.every(isPublicReceiptExcerpt) ||
      !record.claims || !Object.values(record.claims).every(digest) ||
      record.recordSha256 !== receiptRecordDigest(record)) throw new Error('Missing or changed normalized browser receipt for '+id);
  if (record.claims[id] !== receiptClaimDigest(id,receipt)) throw new Error('Browser receipt claim differs from recorded example: '+id);
  return record.recordSha256;
}
