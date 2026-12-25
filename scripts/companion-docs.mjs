// Companion releases have their own npm archives and source revisions. Do not
// put these files in the core search index or replace identically named guides.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const releases = {
  html: {
    version: '2.0.0',
    revision: '9a10a4b63a52ffe3d5e26fa3716013384e7af4b8',
    files: {
      'guide.md': '1cdf1d06ec03b7c3c71798aff574beabc18cb5584f5a040666b4d7395126a6df',
      'MIGRATION.md': 'b20181081d90895ef82284d45b8af9603f7cc61c05379cb5f1dc1c97be5f0901',
    },
  },
  router: {
    version: '0.3.2',
    revision: '840145dcf0f487a81a7a9b78ad32f9b074797ad9',
    files: {
      'readme.md': '17cc58d2a78d90e87cd2cfa7d8d5cd33ae96d89ae553bb7b9c4a29b5f44e005e',
      'DESIGN.md': 'fbe1d1154effcc5b48df5d5752a13b3c21b6d522383fb82f0906522f48894958',
      'changelog.md': '610d7c878265a4f00728152b522c6e5074188f03499f7ac65c045a0af69cbc80',
    },
  },
};

function sourceFor(id, file) {
  const { version, revision } = releases[id];
  const source = `${revision}/packages/${id}/${file}`;
  return {
    packageName: '@mnjs/' + id, packageVersion: version, file, sourceRevision: revision,
    sourceUrl: 'https://github.com/marionettejs/marionette/blob/' + source,
    markdownUrl: 'https://raw.githubusercontent.com/marionettejs/marionette/' + source,
  };
}

export function companionForPage(source) {
  if (source === 'packages/html/guide.md' || source === 'docs/packages/html.md') return sourceFor('html', 'guide.md');
  if (source === 'docs/packages/router.md') return sourceFor('router', 'readme.md');
}

// npm ci verifies the archive integrity. Check each document again before
// publishing, including when starting the local stdio server from a checkout.
export async function loadCompanions({ root = fileURLToPath(new URL('../', import.meta.url)), onUnavailable } = {}) {
  const json = async path => JSON.parse(await readFile(join(root, path), 'utf8'));
  const { packages } = await json('package-lock.json');
  async function readPackage(id) {
    const { version, files } = releases[id];
    const guides = [];
    const name = '@mnjs/' + id;
    const dir = 'node_modules/' + name;
    const pin = packages[dir];
    const pkg = await json(dir + '/package.json');
    if (pkg.name !== name || pkg.version !== version || packages[''].devDependencies[name] !== version ||
        pin?.version !== version || pin.resolved !== `https://registry.npmjs.org/${name}/-/${id}-${version}.tgz` ||
        !/^sha512-[A-Za-z0-9+/]{86}==$/.test(pin.integrity)) {
      throw new Error(`Expected published ${name}@${version} for companion documentation`);
    }
    for (const [file, sha256] of Object.entries(files)) {
      const markdown = await readFile(join(root, dir, file), 'utf8');
      if (createHash('sha256').update(markdown).digest('hex') !== sha256) {
        throw new Error(`Unexpected companion document: ${name}@${version}/${file}`);
      }
      guides.push({
        metadata: {
          ...sourceFor(id, file), sha256, archive: pin.resolved, integrity: pin.integrity,
          uri: `marionette://companions/${id}/${version}/${file}`,
        },
        markdown,
      });
    }
    return guides;
  }

  const verified = [];
  for (const id of Object.keys(releases)) {
    try {
      verified.push(...await readPackage(id));
    } catch (error) {
      // Builds require every guide. Only the local server opts into partial
      // availability, and it never serves part of a failed package.
      if (!onUnavailable) throw error;
      onUnavailable('@mnjs/' + id);
    }
  }
  return verified;
}
