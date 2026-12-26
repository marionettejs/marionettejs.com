import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { vendorModules } from '../site/assets/demo-vendor-modules.js';

const directory = fileURLToPath(new URL('../site/demos/prompt-desk/', import.meta.url));
const change = fileURLToPath(new URL('../content/prompt-desk/handover.patch', import.meta.url));

export async function readDesk(folder = directory) {
  const names = (await readdir(folder)).filter(name => /\.(js|css)$/.test(name)).sort();
  return Object.fromEntries(await Promise.all(names.map(async name => [name, await readFile(join(folder, name), 'utf8')])));
}

// "After" is the published source plus the displayed handover patch, applied exactly.
// If the source moves on without the patch, the build stops here.
export async function readChangedDesk() {
  const staging = await mkdtemp(join(tmpdir(), 'prompt-desk-'));
  try {
    await cp(directory, staging, { recursive: true });
    execFileSync('git', ['apply', '--whitespace=nowarn', change], { cwd: staging, stdio: ['ignore', 'ignore', 'inherit'] });
    return await readDesk(staging);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

// The page runs the same modules a visitor downloads. Only their package imports
// change: they resolve to the vendor bundle the rest of the site already loads.
export async function bundleDesk(files, vendorUrl) {
  const entry = `import './setup.js';
export { Region } from 'marionette';
export { DeskApplication } from './desk-application.js';
export { showService } from './show-service.js';`;
  const result = await build({
    stdin: { contents: entry, sourcefile: 'entry.js', loader: 'js' },
    bundle: true, format: 'esm', target: 'es2022', write: false, legalComments: 'none',
    external: [vendorUrl],
    plugins: [{
      name: 'prompt-desk',
      setup(plugin) {
        plugin.onResolve({ filter: /^\.\// }, ({ path }) => ({ path: path.slice(2), namespace: 'desk' }));
        plugin.onLoad({ filter: /.*/, namespace: 'desk' }, ({ path }) => {
          if (!files[path]) throw new Error(`Prompt Desk has no module named ${path}.`);
          return { contents: files[path], loader: 'js' };
        });
        plugin.onResolve({ filter: /^(marionette|@mnjs\/.*)$/ }, ({ path }) => ({ path, namespace: 'desk-package' }));
        plugin.onLoad({ filter: /.*/, namespace: 'desk-package' }, ({ path }) => {
          if (!Object.hasOwn(vendorModules, path)) throw new Error(`The vendor bundle does not include ${path}.`);
          return { contents: `${vendorModules[path].declaration} from ${JSON.stringify(vendorUrl)};`, loader: 'js' };
        });
      },
    }],
  });
  return result.outputFiles[0].text;
}

export async function buildPromptDesk({ vendorUrl }) {
  const versions = { before: await readDesk(), after: await readChangedDesk() };
  const outputs = {}, bundles = {};
  for (const [version, files] of Object.entries(versions)) {
    const script = await bundleDesk(files, vendorUrl), style = files['style.css'];
    const url = (extension, source) => `/assets/prompt-desk/${version}.${extension}?v=${createHash('sha256').update(source).digest('hex').slice(0, 12)}`;
    Object.assign(outputs, { [`${version}.js`]: script, [`${version}.css`]: style, [`${version}.json`]: JSON.stringify(files) });
    bundles[version] = { script: url('js', script), style: url('css', style), source: url('json', outputs[`${version}.json`]) };
  }
  return {
    bundles,
    async write(out) {
      await mkdir(join(out, 'assets/prompt-desk'), { recursive: true });
      for (const [name, source] of Object.entries(outputs)) await writeFile(join(out, 'assets/prompt-desk', name), source);
      await cp(change, join(out, 'demos/prompt-desk/handover.patch'));
    },
  };
}
