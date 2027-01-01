import { test } from 'node:test';
import { newsPosts } from '../content/news.mjs';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { parse } from '@babel/parser';

function moduleImports(source) {
  const imports = [];
  const visit = node => {
    if (!node || typeof node !== 'object') return;
    if (['ImportDeclaration', 'ImportExpression', 'ExportNamedDeclaration', 'ExportAllDeclaration'].includes(node.type) && node.source?.value) imports.push(node.source.value);
    if (node.type === 'CallExpression' && node.callee.type === 'Import' && node.arguments[0]?.value) imports.push(node.arguments[0].value);
    for (const [key, value] of Object.entries(node)) {
      if (['loc', 'comments', 'tokens', 'errors'].includes(key)) continue;
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') visit(value);
    }
  };
  visit(parse(source, { sourceType:'module' }));
  return imports;
}

const root=fileURLToPath(new URL('../',import.meta.url));
const out=resolve(root,'dist');
const manifest=JSON.parse(await readFile(resolve(out,'docs/manifest.json'),'utf8'));
const supplemental=JSON.parse(await readFile(resolve(out,'docs/supplemental-manifest.json'),'utf8'));
const documentationPages=[...manifest.pages,...supplemental.pages];
const installedPackage=JSON.parse(await readFile(resolve(root,'node_modules/marionette/package.json'),'utf8'));
const catalog=JSON.parse(await readFile(resolve(out,'docs/diagnostics.json'),'utf8'));
const routes=['news/index.html',...newsPosts.map(post => `${post.path.slice(1)}index.html`),'case-studies/index.html','case-studies/realworld/index.html','case-studies/roundingwell/index.html','case-studies/vikunja/index.html','demos/index.html','errors/index.html',...catalog.diagnostics.map(entry=>`errors/${entry.code}/index.html`),'thanks/index.html','index.html','why/index.html','404.html',...documentationPages.map(page=>`${page.route}/index.html`)];

test('shared pages include one branded Context7 widget; standalone and machine artifacts exclude it', async () => {
  const widget = /src="https:\/\/context7.com\/widget.js"/g;
  const representative = ['index.html','why/index.html','ecosystem/index.html','ecosystem/zag/index.html','demos/index.html','news/index.html','news/the-ecosystem-was-already-there/index.html','privacy/index.html','docs/index.html','404.html'];
  const shared = new Set();
  for (const route of await readdir(out,{ recursive:true })) {
    if (!route.endsWith('.html')) continue;
    const html = await readFile(resolve(out,route),'utf8');
    const usesShell = html.includes('<header class="site-header">');
    assert.equal((html.match(widget) || []).length, usesShell ? 1 : 0, route);
    if (!usesShell) continue;
    shared.add(route);
    assert.match(html, /<script async src="https:\/\/context7.com\/widget.js"/);
    assert.match(html, /data-library="\/marionettejs\/marionette"/);
    assert.match(html, /data-color="#b4232d" data-position="bottom-right"/);
    assert.match(html, /data-placeholder="Ask about Marionette v5…"/);
    assert.match(html, /Questions are sent to Context7\./);
  }
  for (const route of representative) assert.ok(shared.has(route),route);
  for (const route of ['ecosystem/zag/run/index.html','zh-CN/news/react-show-your-work/index.html']) {
    const html=await readFile(resolve(out,route),'utf8');
    assert.ok(!html.includes('context7.com/widget.js'),route);
  }
  for (const page of documentationPages) {
    assert.ok(shared.has(`${page.route}/index.html`),page.route);
    const markdownPath = page.route === 'docs' ? 'docs/index.md' : `${page.route}.md`;
    assert.ok(!(await readFile(resolve(out, markdownPath), 'utf8')).includes('context7.com/widget.js'));
  }
  for(const path of ['llms.txt','docs/llms.txt','ecosystem/catalog.json','ecosystem/revision.json','ecosystem/zag/guide.md']) {
    assert.ok(!(await readFile(resolve(out,path),'utf8')).includes('context7.com/widget.js'),path);
  }
  const privacy=await readFile(resolve(out,'privacy/index.html'),'utf8');
  assert.ok(privacy.includes('available on ordinary pages using the shared site layout'));
  assert.ok(privacy.includes('Messages you submit are sent to Context7'));
  assert.ok(privacy.includes('The controls above apply to PostHog only.'));
});

test('every built page has valid local links, fragments, and asset references',async()=>{
  let checked=0;
  for(const route of routes){
    const html=await readFile(resolve(out,route),'utf8');
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,route);
    assert.match(html,/<html lang="en">/);
    assert.equal((html.match(/src="https:\/\/context7.com\/docs7-analytics.js"/g) || []).length, 1, route);
    assert.ok(html.includes('<script defer src="https://context7.com/docs7-analytics.js" data-site="b83657b2-fde7-4916-a683-2d3ba41f185b"></script>'), route);
    for (const link of ['/thanks/', 'https://github.com/sponsors/paulfalgout', 'https://store.marionettejs.com/', 'https://x.com/marionettejs', `https://www.npmjs.com/package/marionette/v/${installedPackage.version}`]) {
      assert.ok(html.includes(`href="${link}"`), `${route}: missing shared footer link ${link}`);
    }
    assert.ok(!html.includes('https://www.patreon.com/marionettejs'), `${route}: obsolete Patreon link`);
    if (route === 'index.html' || route === 'thanks/index.html') {
      assert.ok(html.includes('<a class="button" href="https://github.com/sponsors/paulfalgout">Sponsor Marionette'), `${route}: missing sponsor button`);
    }
    const socialImage = html.match(/property="og:image" content="([^"]+)"/);
    assert.ok(socialImage, `${route}: missing social preview`);
    const socialUrl = new URL(socialImage[1]);
    assert.equal(socialUrl.origin, 'https://marionettejs.com');
    assert.ok((await stat(resolve(out, `.${socialUrl.pathname}`))).isFile(), `${route}: missing social image`);
    assert.match(html, (route === '404.html') ? /<meta name="robots" content="noindex, follow">/ : /<meta name="robots" content="index, follow">/);
    const base=new URL(route.replace(/index.html$/,''),'http://preview.local/');
    for(const [,ref]of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      const url=new URL(ref,base);
      if(url.origin!==base.origin)continue;
      let target=resolve(out,`.${decodeURIComponent(url.pathname)}`);
      if((await stat(target)).isDirectory())target=resolve(target,'index.html');
      assert.ok((await stat(target)).isFile(),`${route}: ${ref}`);
      if(url.hash && extname(target)==='.html'){
        const body=await readFile(target,'utf8');
        assert.ok(body.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),`${route}: missing ${ref}`);
      }
      checked++;
    }
  }
  assert.ok(checked>40);
});

test('all local JavaScript imports and CSS imports resolve in the built output',async()=>{
  for(const file of ['assets/site.js','assets/hero.js','assets/motion.js','assets/playground.js','assets/examples.js','assets/playground-runtime.js','assets/playground.css','assets/site.css','assets/night.css','assets/docs.js','assets/docs.css','assets/case-studies.css','assets/news.css','assets/news.js']){
    const body=await readFile(resolve(out,file),'utf8');
    const imports = file.endsWith('.js') ? moduleImports(body) : [...body.matchAll(/@import url\(['"]([^'"]+)['"]/g)].map(match => match[1]);
    for(const path of imports){
      const target=resolve(dirname(resolve(out,file)),path.split('?')[0]);
      assert.ok((await stat(target)).isFile(),`${file}: ${path}`);
    }
  }
});

test('published demo runtime matches the installed artifact',async()=>{
  const provenance=JSON.parse(await readFile(resolve(out,'reference/provenance.json'),'utf8'));
  const homepage = await readFile(resolve(out,'index.html'),'utf8');
  const releaseMinor = manifest.packageVersion.split('.').slice(0, 2).join('.');
  assert.ok(homepage.includes(`data-release-minor="${releaseMinor}"`));
  assert.ok(homepage.includes(`MARIONETTE ${releaseMinor}</p>`));
  assert.ok(homepage.includes(`Demo runtime: Marionette ${provenance.packageVersion} ·`));
  assert.doesNotMatch(homepage, /Marionette 5 RC|MARIONETTE 5\.0 · RC/);
  assert.match(provenance.libraryRevision,/^[a-f0-9]{40}$/);
  const hash=createHash('sha256').update(await readFile(resolve(out,'vendor/marionette.js'))).digest('hex');
  assert.equal(hash,provenance.bundleSha256);
  const runtime = await build({ entryPoints: [resolve(root, 'node_modules/marionette/dist/marionette.js')],
    bundle: true, format: 'esm', platform: 'browser', target: 'es2022', write: false, legalComments: 'inline' });
  assert.equal(hash, createHash('sha256').update(runtime.outputFiles[0].contents).digest('hex'),
    'Delivered runtime matches a bundle of the installed package and its pinned dependencies.');
  assert.equal(provenance.packageVersion, installedPackage.version);
  const installed = JSON.parse(await readFile(new URL('../node_modules/marionette/docs-manifest.json', import.meta.url), 'utf8'));
  assert.equal(provenance.packageVersion, installed.packageVersion);
  assert.equal(provenance.libraryRevision, installed.sourceRevision);
  // The immutable documentation snapshot keeps its own release identity.
  const publication = JSON.parse(await readFile(resolve(root, 'content/docs-publication-edits.json'), 'utf8'));
  assert.equal(manifest.packageVersion, publication.releaseEvidence.packageVersion);
  assert.equal(manifest.sourceRevision, publication.releaseEvidence.sourceRevision);
  assert.equal(manifest.contentSha256, publication.releaseEvidence.contentSha256);
  assert.equal(manifest.sourceDirty, false);
  assert.match(await readFile(resolve(out,'vendor/MARIONETTE-LICENSE.txt'),'utf8'),/MIT/);
});


test('entry, workshop and nested runtime imports use content versions to invalidate browser caches', async () => {
  const entry = await readFile(resolve(out, 'assets/site.js'), 'utf8');
  const version = source => createHash('sha256').update(source).digest('hex').slice(0, 12);
  const html = await readFile(resolve(out, 'index.html'), 'utf8');
  assert.ok(html.includes(`src="/assets/site.js?v=${version(entry)}"`));
  const setup = await readFile(resolve(out, 'docs/agent-start/index.html'), 'utf8');
  const setupModule = await readFile(resolve(out, 'assets/agent-setup.js'), 'utf8');
  assert.ok(setup.includes(`src="/assets/agent-setup.js?v=${version(setupModule)}"`));
  const imports = [...entry.matchAll(/import\('(.+?)\?v=([a-f0-9]+)'\)/g)];
  assert.equal(imports.length, 11);
  for (const [, path, hash] of imports) {
    assert.equal(hash, version(await readFile(resolve(out, 'assets', path))), path);
  }
  const workshop = await readFile(resolve(out, 'assets/playground.js'), 'utf8');
  const dependencies = [...workshop.matchAll(/(?:from |import\()'(\.\/[^']+\.js)\?v=([a-f0-9]+)'/g)];
  assert.deepEqual(dependencies.map(([, path]) => path).sort(), ['./analytics.js', './playground-export.js', './playground-runtime.js', './strings.js']);
  for (const [, path, hash] of dependencies) {
    assert.equal(hash, version(await readFile(resolve(out, 'assets', path))), path);
  }
  assert.doesNotMatch(workshop, /from '\.\/[^']+\.js'/);
  const exporter = await readFile(resolve(out, 'assets/playground-export.js'), 'utf8');
  const runtime = await readFile(resolve(out, 'assets/playground-runtime.js'), 'utf8');
  assert.ok(exporter.includes(`from './playground-runtime.js?v=${version(runtime)}'`));
  assert.doesNotMatch(exporter, /from '\.\/[^']+\.js'/);
  const gallery = await readFile(resolve(out, 'assets/examples.js'), 'utf8');
  for (const [, path, hash] of gallery.matchAll(/from '(\.\/[^']+\.js)\?v=([a-f0-9]+)'/g)) assert.equal(hash, version(await readFile(resolve(out, 'assets', path))), path);
  for (const name of ['examples', 'playground-recipes', 'source-editor', 'playground-runtime']) {
    assert.doesNotMatch(await readFile(resolve(out, `assets/${name}.js`), 'utf8'), /from '\.\/[^']+\.js'/, name);
  }
  const recipes = await readFile(resolve(out, 'assets/playground-recipes.js'), 'utf8');
  const examples = [...recipes.matchAll(/from '(\.\/[^']+\.js)\?v=([a-f0-9]+)'/g)];
  assert.equal(examples.length, 5);
  for (const [, path, hash] of examples) assert.equal(hash, version(await readFile(resolve(out, 'assets', path))), path);

});

test('vendor bundles are requested by content, so a rebuild is always a new URL', async () => {
  const version = source => createHash('sha256').update(source).digest('hex').slice(0, 12);
  const bundles = Object.fromEntries(await Promise.all(['marionette', 'demos'].map(async name =>
    [name, version(await readFile(resolve(out, `vendor/${name}.js`)))])));
  let checked = 0;
  const setupVersion = version(await readFile(resolve(out, 'assets/demo-setup.js')));
  for (const name of ['hero.js', 'motion.js']) {
    const source = await readFile(resolve(out, 'assets', name), 'utf8');
    assert.ok(source.includes(`from './demo-setup.js?v=${setupVersion}'`), `${name}: setup must carry its content version`);
  }
  for (const name of ['demo-setup.js', 'playground.js', 'examples.js']) {
    const module = await readFile(resolve(out, 'assets', name), 'utf8');
    const references = [...module.matchAll(/(['"])((?:\.\.)?\/vendor\/(marionette|demos)\.js)(\?v=([a-f0-9]+))?\1/g)];
    assert.ok(references.length, name);
    for (const [, , , bundle, , hash] of references) {
      assert.equal(hash, bundles[bundle], `${name}: ${bundle} must carry its content version`);
      checked++;
    }
  }
  assert.equal(checked, 4);
  // The downloadable project's package facades share the local bundle.
  const archive = await readFile(resolve(out, 'assets/demo-project-tools.js'), 'utf8');
  assert.ok(archive.includes('vendor/marionette.js'));
  assert.ok(archive.includes('from "./marionette.js"'));
});
