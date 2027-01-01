import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const canonicalOrigin = 'https://marionettejs.com';
export function validatePublicationOrigin(value = canonicalOrigin) {
  const url = new URL(value);
  assert.ok(url.protocol === 'https:' && !url.username && !url.password &&
    url.pathname === '/' && !url.search && !url.hash &&
    (value === url.origin || value === url.origin + '/'), 'Expected a plain HTTPS site origin');
  return url.origin;
}
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const maxBytes = 1_000_000;
const perReadTimeout = 15_000;
const publicationTimeout = 120_000;
const guideConcurrency = 8;

export async function readCanonical(path, { signal, timeout = perReadTimeout, fetcher = fetch, siteOrigin = canonicalOrigin } = {}) {
  // Verification is an explicit release operation, not a tool handler. Only the
  // validated configured site origin and generated paths are used; MCP-returned URLs never direct fetch.
  const origin = validatePublicationOrigin(siteOrigin);
  const expectedType = path.endsWith('.md') ? 'text/markdown' : 'application/json';
  const deadline = AbortSignal.timeout(timeout);
  const response = await fetcher(origin + path, { redirect:'error', cache:'no-store', signal:signal ? AbortSignal.any([signal, deadline]) : deadline });
  assert.ok(response.ok, 'Website ecosystem verification failed: HTTP ' + response.status + ' ' + path);
  const type = response.headers.get('content-type')?.split(';',1)[0].trim().toLowerCase();
  assert.equal(type, expectedType, 'Deployed content type differs: ' + path);
  const reader = response.body.getReader();
  const chunks=[]; let size=0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new Error('Website ecosystem verification response exceeded 1 MB: ' + path); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks);
}

export async function verifyEcosystemPublication(snapshot, mcpResource, mcpGuide, read = readCanonical, { siteOrigin } = {}) {
  const publicationOrigin = validatePublicationOrigin(siteOrigin);
  const expected = snapshot.provenance;
  const signal = AbortSignal.timeout(publicationTimeout);
  const get = path => read(path, { signal, siteOrigin: publicationOrigin });
  const site = JSON.parse(await get('/ecosystem/revision.json'));
  assert.deepEqual(site, expected, 'Pages ecosystem revision differs from intended build');
  assert.deepEqual(mcpResource.provenance, site, 'Pages/Worker ecosystem revision mismatch; deployment is not atomic');
  const catalog = await get('/ecosystem/catalog.json');
  assert.equal(hash(catalog), expected.catalogSha256, 'Deployed catalog bytes differ from revision');
  // Only validated canonical routes from the generated local snapshot are read.
  // Bound the number of simultaneous fetches and the whole publication check.
  const knownGuide = '/ecosystem/zag/guide.md';
  const recipe = snapshot.catalog.recipes.find(item => item.id === 'zag');
  assert.ok(recipe && recipe.markdownUrl === knownGuide);
  const original = snapshot.guides.find(guide => guide.url === knownGuide);
  assert.ok(original);
  for (let offset=0; offset<snapshot.guides.length; offset+=guideConcurrency) {
    await Promise.all(snapshot.guides.slice(offset,offset+guideConcurrency).map(async guide => {
      const body = await get(guide.url);
      assert.equal(hash(body), guide.sha256, 'Deployed canonical guide bytes differ: ' + guide.url);
      if (guide.url === knownGuide) {
        assert.equal(mcpGuide.markdownUrl, canonicalOrigin + original.url);
        assert.equal(mcpGuide.sha256, original.sha256, 'MCP guide digest differs from deployed guide');
        assert.equal(mcpGuide.markdown, body.toString(), 'MCP guide body differs from deployed guide');
      }
    }));
  }
  return { corpusSha256:expected.corpusSha256, catalogSha256:expected.catalogSha256, canonicalGuide:knownGuide, guidesVerified:snapshot.guides.length };
}
