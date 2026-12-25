import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import AdmZip from 'adm-zip';
import { compileProject, projectArchive, inspectSource } from '../tools/demo-project.js';
import { recipes, recipeRuntime } from '../site/assets/playground-recipes.js';
import { vendorModules } from '../site/assets/demo-vendor-modules.js';

test('the demo bundle matches the pinned core and data provenance', async () => {
  const read = path => readFile(new URL('../' + path, import.meta.url));
  const metadata = JSON.parse(await read('site/vendor/demos.provenance.json'));
  const core = JSON.parse(await read('content/provenance.json'));
  const lock = JSON.parse(await read('package-lock.json'));
  const data = lock.packages['node_modules/@mnjs/data'];
  assert.equal(metadata.coreSha256, core.bundleSha256);
  assert.equal(metadata.dataVersion, core.packageVersion);
  assert.equal(metadata.dataVersion, recipeRuntime.data.version);
  assert.equal(metadata.dataVersion, data.version);
  assert.equal(metadata.dataIntegrity, data.integrity);
  const html = lock.packages['node_modules/@mnjs/html'];
  assert.equal(html.version, '2.0.0');
  assert.ok((await read('dist/agent-prompt.md')).includes('`@mnjs/html` ' + html.version));
  assert.equal(metadata.htmlVersion, html.version);
  assert.equal(metadata.htmlVersion, recipeRuntime.html.version);
  assert.equal(metadata.htmlIntegrity, html.integrity);
  const licenses = (await read('site/vendor/DEMOS-LICENSE.txt')).toString();
  assert.ok(licenses.includes('@mnjs/html@' + html.version));
  assert.ok(licenses.includes('BSD 3-Clause License'));
  assert.equal(metadata.bundleSha256, createHash('sha256').update(await read('site/vendor/demos.js')).digest('hex'));
});

test('demo package facades expose their own exports and share the vendored runtime', async t => {
  // The HTML renderer initializes a tree walker on import. Nothing renders in this test.
  globalThis.document = { createTreeWalker: () => ({}) };
  t.after(() => { delete globalThis.document; });
  const vendorURL = new URL('../site/vendor/demos.js', import.meta.url).href;
  const toURL = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
  const facade = name => toURL(`${vendorModules[name].declaration} from ${JSON.stringify(vendorURL)};`);
  const modules = Object.fromEntries(await Promise.all(
    Object.keys(vendorModules).map(async name => [name, await import(facade(name))]),
  ));
  const {
    marionette: core,
    '@mnjs/data': data,
    '@mnjs/html': html,
    '@mnjs/html/marionette': adapter,
    '@mnjs/html/directives/live.js': live,
    '@mnjs/html/directives/repeat.js': repeat,
  } = modules;
  const vendor = await import(vendorURL);
  assert.equal(core.View, vendor.View);
  assert.equal(core.Region, vendor.Region);
  assert.equal(data.Model, vendor.Model);
  assert.equal(html.html, vendor.html);
  assert.equal(typeof live.live, 'function');
  assert.equal(typeof repeat.repeat, 'function');
  assert.equal(adapter.default, vendor.HtmlDomApi);
  assert.deepEqual(Object.keys(adapter), ['HtmlDomApi', 'default', 'setContents']);
  assert.equal(typeof adapter.HtmlDomApi.detachContents, 'function');
  assert.equal('mathml' in html, false);
  await assert.rejects(() => import(toURL(`import { Model } from ${JSON.stringify(facade('marionette'))}; export { Model };`)),
    /does not provide an export named 'Model'/);
});

for (const recipe of recipes) {
  test(recipe.id + ': real modules, independent app code, exact source excerpts', async () => {
    const input = {title:recipe.title,css:recipe.css,files:recipe.sourceFiles};
    const compiled = compileProject(input);
    assert.equal(compiled.project.entry,'main.js');
    for (const [file,source] of Object.entries(recipe.sourceFiles)) {
      const directory = file === 'lesson-ui.js' ? 'shared' : recipe.id;
      assert.equal(source,await readFile(new URL('../site/demos/projects/'+directory+'/'+file,import.meta.url),'utf8'),'Generated registry must match the actual module');
      if (!['main.js','lesson.js','lesson-ui.js'].includes(file)) {
        assert.doesNotMatch(source,/\b(demoInspector|explain|story)\s*[.(]/);
        assert.doesNotMatch(source,/from ['"]\.\/(lesson|lesson-ui|source)\.js/);
      }
    }
    for (const entry of recipe.readingGuide) {
      const section = compiled.sections[entry.file][entry.symbol];
      assert.ok(section,entry.symbol);
      assert.equal(recipe.sourceFiles[entry.file].split('\n').slice(section.line-1,section.endLine).join('\n').trimEnd().replace(/,$/,''),section.text.trimEnd().replace(/,$/,''));
    }
    const archive=projectArchive(input,'export const View = {};','MIT',recipeRuntime);
    assert.equal(archive.type,'application/zip');
    const bytes = Buffer.from(await archive.arrayBuffer());
    assert.equal(bytes.readUInt32LE(0),0x04034b50);
    const zip = new AdmZip(bytes);
    for (const [file, source] of Object.entries(input.files)) assert.equal(zip.readAsText(file), source);
    assert.equal(zip.readAsText('vendor/marionette.js'), 'export const View = {};');
    assert.equal(zip.readAsText('vendor/LICENSE.txt'), 'MIT');
    assert.deepEqual(JSON.parse(zip.readAsText('vendor/runtime.json')), recipeRuntime);
    const imports = JSON.parse(zip.readAsText('index.html').match(/<script type="importmap">(.*?)<\/script>/)[1]).imports;
    assert.deepEqual(Object.keys(imports), Object.keys(vendorModules));
    assert.equal(new Set(Object.values(imports)).size, Object.keys(vendorModules).length);
    for (const [name, { file, declaration }] of Object.entries(vendorModules)) {
      assert.equal(imports[name], './vendor/' + file);
      assert.equal(zip.readAsText('vendor/' + file), declaration + ' from "./marionette.js";\n');
    }
    // The independent reader must reject a changed payload with its original CRC.
    const corrupt = Buffer.from(bytes);
    const nameLength = corrupt.readUInt16LE(26);
    const firstName = corrupt.subarray(30, 30 + nameLength).toString('utf8');
    corrupt[30 + nameLength + corrupt.readUInt16LE(28)] ^= 1;
    assert.throws(() => new AdmZip(corrupt).getEntry(firstName).getData(), /CRC/);
  });
}

test('module linker parses imports without rewriting comments or strings and reports errors by file',()=>{
  const files={
    'main.js': "import { value } from './value.js'; export { value }; const text = \"import nope from './ghost.js'\"; // import './ghost.js'\n",
    'value.js': 'export let value = 1; export const load = () => import("./main.js");',
  };
  const compiled=compileProject({title:'Modules',css:'',files});
  assert.match(compiled.project.modules['main.js'],/from "demo:value.js"/);
  assert.match(compiled.project.modules['main.js'],/import nope from '\.\/ghost.js'/);
  assert.match(compiled.project.modules['value.js'],/import\("demo:main.js"\)/);
  assert.throws(()=>compileProject({title:'Bad',css:'',files:{'main.js':"import './missing.js'"}}),/main.js: unknown project import/);
  assert.throws(()=>compileProject({title:'Bad',css:'',files:{'main.js':'const = broken'}}),/main.js:/);
  assert.throws(()=>compileProject({title:'Bad',css:'',files:{'main.js':'import(userInput)'}}),/dynamic imports need a literal/);
  assert.throws(()=>compileProject({title:'Bad',css:'',files:{'main.js':"import 'https://example.com/code.js'"}}),/unknown project import/);
});

test('edited method excerpts come from the edited snapshot, with HTML escaped',()=>{
  const recipe=recipes[0];
  const files={...recipe.sourceFiles,'app.js':recipe.sourceFiles['app.js'].replace('return this.collection.add({','// </code><script>test</script>\n    return this.collection.add({')};
  const {sections}=compileProject({title:recipe.title,css:recipe.css,files});
  assert.match(sections['app.js']['Todos.addTodo'].text,/<script>test<\/script>/);
  assert.doesNotMatch(sections['app.js']['Todos.addTodo'].highlighted,/<script>/);
  assert.match(sections['app.js']['Todos.addTodo'].highlighted,/&lt;script&gt;/);
  assert.equal(sections['app.js']['Todos.addTodo'].parts.map(part => part.text).join(''), sections['app.js']['Todos.addTodo'].text);
  assert.ok(sections['app.js']['Todos.addTodo'].parts.some(part => part.type === 'comment' && part.text === '// </code><script>test</script>'));
  assert.match(sections['app.js']['Todos.addTodo'].highlighted, /<span class="syntax-comment">\/\/ &lt;\/code&gt;&lt;script&gt;test&lt;\/script&gt;<\/span>/);
});

test('editor highlights incomplete drafts safely and finds symbols without resolving imports', () => {
  const source = "import './missing.js';\nconst Radio = View.extend({\n  onAttach() {\n    return '<img src=x onerror=alert(1)>';\n  }\n});\n";
  const result = inspectSource(source);
  assert.deepEqual(result.symbols, [{ symbol: 'Radio.onAttach', line: 3, endLine: 5 }]);
  assert.match(result.highlighted, /syntax-keyword/);
  assert.doesNotMatch(result.highlighted, /<img/);
  assert.match(result.highlighted, /&lt;img/);
  for (const draft of ["const unfinished = '<svg onload=alert(1)>' +", '/* <script>alert(1)</script>']) {
    const highlighted = inspectSource(draft).highlighted;
    assert.doesNotMatch(highlighted, /<(svg|script)/);
    assert.match(highlighted, /syntax-(string|comment)/);
  }
  assert.match(inspectSource('a { color: #fff; content: "<img>"; }', 'css').highlighted, /&lt;img&gt;/);
});
