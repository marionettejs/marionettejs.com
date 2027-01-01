// Shared by the full site build and focused artifact qualification.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { createEcosystemSnapshot } from '../mcp/ecosystem-integrity.mjs';
import { ecosystemIndexMarkdown } from './ecosystem-index-markdown.mjs';

export async function writeEcosystemArtifacts(out, catalog, markdown) {
  const snapshot = createEcosystemSnapshot(catalog, markdown);
  const root = resolve(out, 'ecosystem');
  await mkdir(root, { recursive: true });
  await Promise.all([
    writeFile(resolve(root, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n'),
    writeFile(resolve(root, 'revision.json'), JSON.stringify(snapshot.provenance, null, 2) + '\n'),
    writeFile(resolve(root, 'index.md'), ecosystemIndexMarkdown(snapshot)),
    ...snapshot.guides.map(async guide => {
      const dest = resolve(out, guide.url.slice(1));
      // URL syntax was validated against the canonical guide route before any write.
      const within = relative(root, dest);
      if (!within || isAbsolute(within) || within.startsWith('..')) throw new Error('Invalid ecosystem output route');
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, guide.body);
    }),
  ]);
  return snapshot;
}
