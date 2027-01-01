// Trusted Node/Worker snapshot integrity boundary. Never hash per tool call.
import { createHash } from 'node:crypto';
import { createEcosystemIndex } from '../content/ecosystem-index.mjs';
const hash = text => createHash('sha256').update(text).digest('hex');

function provenanceFor(catalog, guides) {
  // This is the digest of the exact emitted catalog.json bytes (including key
  // order, spacing and trailing newline), not a semantic/canonical JSON hash.
  const catalogSha256 = hash(JSON.stringify(catalog,null,2)+'\n');
  const guideDigests = guides.map(({url,sha256})=>({url,sha256})).sort((a,b)=>a.url.localeCompare(b.url,'en'));
  const corpusSha256=hash(JSON.stringify({catalogSha256,guides:guideDigests}));
  return {corpusKind:'website-authored-ecosystem',schemaVersion:catalog.schemaVersion,catalogSha256,corpusSha256};
}
export function createEcosystemSnapshot(catalog, markdown) {
  const guides=markdown.map(({url,body})=>({url,body,sha256:hash(body)}));
  const snapshot={provenance:provenanceFor(catalog,guides),catalog,guides};
  verifyEcosystemSnapshot(snapshot);
  return snapshot;
}
export function verifyEcosystemSnapshot(snapshot) {
  const {provenance,catalog,guides}=snapshot;
  if(!provenance||Object.keys(provenance).sort().join(',')!=='catalogSha256,corpusKind,corpusSha256,schemaVersion'||provenance?.corpusKind!=='website-authored-ecosystem'||provenance.schemaVersion!==catalog?.schemaVersion||catalog.schemaVersion!==1||!Array.isArray(guides)) throw new Error('Invalid ecosystem provenance/schema');
  for(const guide of guides) {
    if(typeof guide.body!=='string'||guide.sha256!==hash(guide.body))throw new Error('Ecosystem guide digest mismatch: '+guide.url);
  }
  const expected=provenanceFor(catalog,guides);
  if(provenance.catalogSha256!==expected.catalogSha256)throw new Error('Ecosystem catalog digest mismatch');
  if(provenance.corpusSha256!==expected.corpusSha256)throw new Error('Ecosystem aggregate digest mismatch');
  const index=createEcosystemIndex(catalog,guides);
  if(guides.length!==index.summary().guideCount)throw new Error('Missing ecosystem Markdown');
  return index;
}
