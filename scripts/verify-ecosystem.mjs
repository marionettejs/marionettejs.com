import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const origin = 'https://marionettejs.com';
const hash = text => createHash('sha256').update(text).digest('hex');

async function readCanonical(path) {
  // Verification is an explicit release operation, not a tool handler. Only the
  // fixed site origin and generated paths are used; MCP-returned URLs never direct fetch.
  const response = await fetch(origin + path, { redirect:'error', cache:'no-store' });
  assert.ok(response.ok, 'Website ecosystem verification failed: HTTP ' + response.status);
  const reader = response.body.getReader();
  const chunks=[]; let size=0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1_000_000) { await reader.cancel(); throw new Error('Website ecosystem verification response exceeded 1 MB'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks).toString('utf8');
}

export async function verifyEcosystemPublication(snapshot, mcpResource, mcpGuide, read = readCanonical) {
  const expected = snapshot.provenance;
  const site = JSON.parse(await read('/ecosystem/revision.json'));
  assert.deepEqual(site, expected, 'Pages ecosystem revision differs from intended build');
  assert.deepEqual(mcpResource.provenance, site, 'Pages/Worker ecosystem revision mismatch; deployment is not atomic');
  const catalog = await read('/ecosystem/catalog.json');
  assert.equal(hash(catalog), expected.catalogSha256, 'Deployed catalog bytes differ from revision');
  // Canonical known fixture from the exact generated directory; no URL supplied by a caller or MCP result is followed.
  const recipe = snapshot.catalog.recipes.find(item => item.id === 'zag');
  assert.ok(recipe && recipe.markdownUrl === '/ecosystem/zag/guide.md');
  const original = snapshot.guides.find(guide => guide.url === recipe.markdownUrl);
  assert.ok(original);
  const body = await read('/ecosystem/zag/guide.md');
  assert.equal(hash(body), original.sha256, 'Deployed canonical guide bytes differ');
  assert.equal(mcpGuide.markdownUrl, origin + original.url);
  assert.equal(mcpGuide.sha256, original.sha256, 'MCP guide digest differs from deployed guide');
  assert.equal(mcpGuide.markdown, body, 'MCP guide body differs from deployed guide');
  return { corpusSha256:expected.corpusSha256, catalogSha256:expected.catalogSha256, canonicalGuide:original.url };
}
