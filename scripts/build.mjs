import { anniversary, anniversaryPage } from '../content/news/anniversary.mjs';
import { introduceFormKit, introduceFormKitPage } from '../content/news/introducing-formkit/index.mjs';
import { chineseBenchmarkPath, renderChineseBenchmarkPage } from '../content/zh-CN/react-show-your-work/index.mjs';
import { irreconcilableDiffs, irreconcilableDiffsPage } from '../content/news/irreconcilable-diffs/index.mjs';
import { reactShowYourWork, reactShowYourWorkPage } from '../content/news/react-show-your-work/index.mjs';
import { aiCost, aiCostPage } from '../content/news/ai-cost/index.mjs';
import { release510Post, release510Page } from '../content/news/release-510.mjs';
import { release520Post, release520Page } from '../content/news/release-520.mjs';
import { release530Post, release530Page } from '../content/news/release-530.mjs';
import { escapeHtml as escape } from './html.mjs';
import { mkdir, rm, cp, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { siteOrigin, socialMetadata, articleMetadata, sitemapMetadata } from './seo.mjs';
import { analyticsConfig } from '../site/assets/analytics-config.js';
import { privacy } from '../content/privacy.mjs';
import { build as bundle } from 'esbuild';
import { home, why } from '../content/pages.mjs';
import { ecosystem, catalogJson } from '../content/ecosystem.mjs';
import { ecosystemRecipes, recipeMarkdown } from '../content/ecosystem-recipes.mjs';
import { ecosystemDetailPages, ecosystemDetailRoutes, ecosystemDetailMarkdown } from '../content/ecosystem-details.mjs';
import { writeEcosystemArtifacts } from './write-ecosystem-artifacts.mjs';
import { caseStudies, studies, studyPage } from '../content/case-studies.mjs';
import { ecosystemWasAlreadyThere, ecosystemWasAlreadyTherePage } from '../content/news/ecosystem-was-already-there/index.mjs';
import { news, newsPosts, announcement, announcementPage, storeStory, storeStoryPage, maintenanceResearch, maintenanceResearchPage } from '../content/news.mjs';
import { examples } from '../content/examples.mjs';
import { thanks } from '../content/thanks.mjs';
import { workshop } from '../content/playground.mjs';
import { promptDesk } from '../content/prompt-desk.mjs';
import { release, released } from './agent-setup.mjs';
import installed from 'marionette/package.json' with { type: 'json' };
import { buildPromptDesk } from './prompt-desk.mjs';
import { adoptionQuestions, adoptionPrompt } from '../content/adoption.mjs';
import { buildLibraryDocs, readSnapshot, readSupplementalPages } from './library-docs.mjs';
import { publication } from './published-docs.mjs';
import { syncedSupplementalPages } from './reading-navigation.mjs';
import { runtime } from '../site/assets/workshop-starter.js';

// The homepage also carries the command. Fail before writing a public build.
const bin = typeof installed.bin === 'string' ? installed.bin : installed.bin?.marionette;
if (!released || installed.version !== release || !bin) {
  throw new Error('The skill CTA requires matching Marionette 5.3.0+ docs and CLI.');
}
await readFile(new URL(bin, import.meta.resolve('marionette/package.json')));

const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, 'dist');
const provenance = JSON.parse(await readFile(resolve(root, 'content/provenance.json'), 'utf8'));
const stylesheetUrls = Object.fromEntries(await Promise.all(['site', 'night', 'playground', 'docs', 'examples', 'case-studies', 'news', 'stage', 'prompt-desk', 'ecosystem'].map(async name => {
  const css = await readFile(resolve(root, `site/assets/${name}.css`));
  return [name, `/assets/${name}.css?v=${createHash('sha256').update(css).digest('hex').slice(0, 12)}`];
})));
const digest = source => createHash('sha256').update(source).digest('hex').slice(0, 12);
// The vendor bundles are rebuilt independently of the package version they were
// named after, so keying their URLs on that version hides a rebuild from every
// browser and crawler already holding the old bytes.
const vendorVersions = Object.fromEntries(await Promise.all(['marionette', 'demos'].map(async name =>
  [name, digest(await readFile(resolve(root, `site/vendor/${name}.js`)))])));
const versionVendor = module => module.replace(/(['"])((?:\.\.)?\/vendor\/(marionette|demos)\.js)(?:\?v=[^'"]*)?\1/g,
  (whole, quote, path, name) => `${quote}${path}?v=${vendorVersions[name]}${quote}`);
const analyticsManifest = JSON.parse(await readFile(resolve(root, 'content/library-docs/manifest.json'), 'utf8'));
const { pages: archivedPages } = await readSnapshot(resolve(root, 'content/library-docs'));
const supplementalManifest = { pages: await readSupplementalPages(resolve(root, 'content/supplemental-docs'), archivedPages, syncedSupplementalPages(publication)) };
const analyticsDiagnostics = JSON.parse(await readFile(resolve(root, 'content/library-docs/config/diagnostics/catalog.json'), 'utf8'));
const caseStudyRoutes = ['/case-studies/', ...studies.map(study => study.path)];
const newsRoutes = ['/news/', ...newsPosts.map(post => post.path)];
const analyticsRoutes = [...newsRoutes, '/errors/', ...analyticsDiagnostics.diagnostics.map(entry => entry.docsAnchor), '/', '/why/', '/thanks/', '/demos/', '/ecosystem/', promptDesk.route, '/privacy/', ...caseStudyRoutes, '/docs/agent-start/', '/docs/coverage/', '/docs/mcp/', ...[...analyticsManifest.pages, ...supplementalManifest.pages].map(page => `/${page.route}/`)];
const analyticsSource = (await readFile(resolve(root, 'site/assets/analytics.js'), 'utf8')).replace(/\/\* PUBLIC_ANALYTICS_ROUTES \*\/ \[[^\]]*\]/, JSON.stringify(analyticsRoutes));
const readModule = async path => path === './analytics.js' || path === 'analytics.js' ? analyticsSource : versionVendor(await readFile(resolve(root, 'site/assets', path), 'utf8'));
// Version the workshop's static imports before hashing the module that loads it.
// Otherwise returning browsers can combine new tools with a cached old runner.
async function versionImports(module, built = {}) {
  for (const [expression, quote, path] of module.matchAll(/from\s*(['"])(\.\/[^'"]+\.js)\1/g)) {
    const source = built[path] ?? await readModule(path);
    module = module.replace(expression, `from ${quote}${path}?v=${digest(source)}${quote}`);
  }
  for (const [expression, quote, path] of module.matchAll(/import\((['"])(\.\/[^'"]+\.js)\1\)/g)) {
    const source = built[path] ?? await readModule(path);
    module = module.replace(expression, `import(${quote}${path}?v=${digest(source)}${quote})`);
  }
  return module;
}
const runtimeModule = await versionImports(await readModule('playground-runtime.js'));
const runtimeDependency = { './playground-runtime.js': runtimeModule };
const exportModule = await versionImports(await readModule('playground-export.js'), runtimeDependency);
const recipeModule = await versionImports(await readModule('playground-recipes.js'));
const sourceEditorModule = await versionImports(await readModule('source-editor.js'));
const examplesModule = await versionImports(await readModule('examples.js'), { ...runtimeDependency, './playground-export.js': exportModule, './playground-recipes.js': recipeModule, './source-editor.js': sourceEditorModule });
const workshopModule = await versionImports(await readModule('playground.js'), { ...runtimeDependency, './playground-export.js': exportModule, './playground-recipes.js': recipeModule });
const stringsModule = await readModule('strings.js');
const stageModule = await versionImports(await readModule('stage.js'), { './strings.js': stringsModule });
const demoSetupModule = await readModule('demo-setup.js');
const demoDependencies = { './demo-setup.js': demoSetupModule };
const motionModule = await versionImports(await readModule('motion.js'), demoDependencies);
const docsModule = await versionImports(await readModule('docs.js'));
const posthogBundle = await bundle({ entryPoints: [resolve(root, 'site/assets/analytics-posthog.js')], bundle: true, format: 'esm', minify: true, write: false, external: ['./analytics.js'], legalComments: 'inline' });
const posthogModule = await versionImports(posthogBundle.outputFiles[0].text);
const clicksModule = await versionImports(await readModule('analytics-clicks.js'));
const modules = { './analytics-clicks.js': clicksModule, './motion.js': motionModule, './demo-setup.js': demoSetupModule, './analytics-posthog.js': posthogModule, './analytics-config.js': await readModule('analytics-config.js'), './analytics.js': analyticsSource, './docs.js': docsModule, './playground-runtime.js': runtimeModule, './playground-export.js': exportModule, './playground-recipes.js': recipeModule, './source-editor.js': sourceEditorModule, './examples.js': examplesModule, './playground.js': workshopModule };
modules['./hero.js'] = await versionImports(await readModule('hero.js'), demoDependencies);
const promptDeskModule = await versionImports(await readModule('prompt-desk.js'), { ...runtimeDependency, './source-editor.js': sourceEditorModule });
Object.assign(modules, { './strings.js': stringsModule, './stage.js': stageModule, './prompt-desk.js': promptDeskModule });
let entryModule = await versionImports(await readModule('site.js'), modules);
for (const [expression, path] of entryModule.matchAll(/import\('(\.\/[^']+\.js)'\)/g)) {
  const source = modules[path] ??= await readModule(path);
  entryModule = entryModule.replace(expression, `import('${path}?v=${digest(source)}')`);
}
const ecosystemDirectoryModule = await readModule('ecosystem.js');
const ecosystemDetailModule = await readModule('ecosystem-detail.js');
const entryUrl = `/assets/site.js?v=${digest(entryModule)}`;
const vendorUrl = `/vendor/demos.js?v=${vendorVersions.demos}`;
const desk = await buildPromptDesk({ vendorUrl });
const siteRevision = (await promisify(execFile)('git', ['rev-parse', 'HEAD'], { cwd: root })).stdout.trim();
const navigation = (active, route) => `<nav aria-label="Main navigation">${[
  ['why', '/why/', 'Why'], ['docs', '/docs/', 'Docs'],
  ['examples', '/demos/', 'Demos'], ['ecosystem', '/ecosystem/', 'Ecosystem'], ['news', '/news/', 'News']
].map(([section, href, label]) => `<a ${active === section || section === 'news' && active === 'case-studies' ? 'class="is-active"' : ''} ${route === href ? 'aria-current="page"' : ''} href="${href}">${label}</a>`).join('')}<a class="nav-example" href="https://github.com/marionettejs/marionette">GitHub <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8"/></svg></a></nav>`;
const context7Widget = '<script async src="https://context7.com/widget.js" data-library="/marionettejs/marionette" data-color="#b4232d" data-position="bottom-right" data-placeholder="Ask about Marionette v5…" data-welcome-message="A little structure goes a long way. Ask about Marionette v5 APIs, examples, or building your app. Questions are sent to Context7."></script>';
const shell = ({title, description, active, body, route, markdown, image, socialImage, article = false, headline, author, contributor, date, dateModified, noindex = false, ecosystemDetail = false, ecosystemMarkdown}) => `<!doctype html>
<html lang="en"><head><meta name="site-revision" content="${siteRevision}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}"><meta name="description" content="${escape(description)}"><title>${escape(title)}</title>${socialMetadata({title, description, route, image, socialImage, article, date, dateModified})}${articleMetadata({title, description, route, image, socialImage, article, headline, author, contributor, date, dateModified})}<link rel="describedby" href="/llms.txt"><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="${stylesheetUrls.site}"><link rel="stylesheet" href="${stylesheetUrls.night}">${['case-studies', 'news'].includes(active) ? `<link rel="stylesheet" href="${stylesheetUrls['case-studies']}">` : ''}${active === 'news' ? `<link rel="stylesheet" href="${stylesheetUrls.news}">` : ''}${ecosystemMarkdown ? `<link rel="alternate" type="text/markdown" href="${ecosystemMarkdown}">` : markdown ? `<link rel="alternate" type="text/markdown" href="${markdown}"><link rel="describedby" href="/docs/llms.txt"><link rel="stylesheet" href="/pagefind/pagefind-ui.css"><link rel="stylesheet" href="${stylesheetUrls.docs}"><script src="/pagefind/pagefind-ui.js"></script><script type="module" src="/assets/docs.js?v=${digest(docsModule)}"></script>` : active === 'why' ? '<link rel="alternate" type="text/markdown" title="First-feature planning brief for agents" href="/adoption-review.md">' : '<link rel="alternate" type="text/markdown" title="Build in Backstage" href="/agent-prompt.md">'}<link rel="stylesheet" href="${stylesheetUrls.playground}">${active === 'examples' ? `<link rel="stylesheet" href="${stylesheetUrls.examples}">` : ''}${active === 'ecosystem' ? `<link rel="stylesheet" href="${stylesheetUrls.ecosystem}">` : ''}${body.includes('data-stage') ? `<link rel="stylesheet" href="${stylesheetUrls.stage}"><link rel="stylesheet" id="desk-style" href="${desk.bundles.before.style}"><script type="application/json" id="stage-config">${JSON.stringify({ bundles: desk.bundles, vendorUrl })}</script>` : ''}${body.includes('data-stage') ? `<link rel="stylesheet" href="${stylesheetUrls['prompt-desk']}">` : ''}<script type="module" src="${entryUrl}"></script>${route === '/ecosystem/' ? `<script type="module" src="/assets/ecosystem.js?v=${digest(ecosystemDirectoryModule)}"></script>` : ''}${ecosystemDetail ? `<script type="module" src="/assets/ecosystem-detail.js?v=${digest(ecosystemDetailModule)}"></script>` : ''}<script defer src="https://context7.com/docs7-analytics.js" data-site="b83657b2-fde7-4916-a683-2d3ba41f185b"></script></head>
<body><a class="skip-link" href="#main">Skip to content</a><header class="site-header"><a class="brand" href="/" aria-label="Marionette home"><img src="/assets/mark.svg" width="38" height="40" alt=""><span>Marionette<span class="brand-version">v5</span></span></a>${navigation(active, route)}</header><main id="main">${body}</main><footer class="site-footer"><a class="footer-brand" href="/"><img src="/assets/mark.svg" width="36" height="38" alt="">Marionette</a><p>Pull a few strings.</p><div class="footer-links"><a href="/why/">The idea</a><a href="/docs/">The details</a><a href="/news/">News</a><a href="/case-studies/">Case Studies</a><a href="/ecosystem/">Ecosystem</a><a href="/docs/agent-start/">Equip your agent</a><a href="/thanks/">Thanks &amp; support</a><a href="/privacy/">Privacy &amp; analytics</a><a href="https://v4.marionettejs.com/docs/current/">v4 docs ↗</a><a href="https://github.com/sponsors/paulfalgout">Sponsor ↗</a><a href="https://store.marionettejs.com/">Merch ↗</a><a href="https://github.com/marionettejs/marionette">GitHub ↗</a><a href="https://x.com/marionettejs">Follow on X ↗</a><a href="https://www.npmjs.com/package/marionette/v/${runtime.version}">npm ↗</a></div><div class="footer-meta"><small>Demo runtime: Marionette ${runtime.version} · <a href="/reference/provenance.json">Source notes</a></small>${['home', 'why'].includes(active) ? '<button class="motion-toggle" type="button" aria-pressed="false" title="Reduce scroll, pointer, and transition effects" hidden>Reduce motion</button>' : ''}</div></footer>${active === 'home' ? renderedWorkshop : ''}${active === 'docs' ? context7Widget : ''}</body></html>`;

const pages = [[anniversary.path.slice(1, -1), anniversaryPage], [introduceFormKit.path.slice(1, -1), introduceFormKitPage], [irreconcilableDiffs.path.slice(1, -1), irreconcilableDiffsPage], [reactShowYourWork.path.slice(1, -1), reactShowYourWorkPage], [aiCost.path.slice(1, -1), aiCostPage], ...(release510Post ? [[release510Post.path.slice(1, -1), release510Page]] : []), [release520Post.path.slice(1, -1), release520Page], [release530Post.path.slice(1, -1), release530Page], ['news', news], [ecosystemWasAlreadyThere.path.slice(1, -1), ecosystemWasAlreadyTherePage], [announcement.path.slice(1, -1), announcementPage], [storeStory.path.slice(1, -1), storeStoryPage], [maintenanceResearch.path.slice(1, -1), maintenanceResearchPage], ['', home], ['why', why], ['thanks', thanks], ['case-studies', caseStudies], ...studies.map(study => [study.path.slice(1, -1), studyPage(study)]), ['demos', examples], ['ecosystem', ecosystem], ['ecosystem/recipes', ecosystemRecipes], ...ecosystemDetailPages.map(page => [page.url.slice(1, -1), page]), [promptDesk.route.slice(1, -1), promptDesk], ['privacy', privacy({ enabled: Boolean(analyticsConfig.projectKey) })]];

await rm(out, {recursive:true, force:true});
await mkdir(out, {recursive:true});
await cp(resolve(root, 'site'), out, {recursive:true});
await writeFile(resolve(out, 'assets/site.js'), entryModule);
await writeFile(resolve(out, 'assets/ecosystem.js'), ecosystemDirectoryModule);
for (const [path, source] of Object.entries(modules)) await writeFile(resolve(out, 'assets', path), source);
await desk.write(out);
const agentBrief = await readFile(resolve(root, 'site/agent-prompt.md'), 'utf8');
const compiledBrief = agentBrief
  .replaceAll('{{runtimeVersion}}', runtime.version)
  .replaceAll('{{htmlVersion}}', runtime.html.version)
  .replaceAll('{{runtimeRevision}}', runtime.revision);
if (workshop.split('<!-- workshop-brief -->').length !== 2) throw new Error('Expected exactly one inline workshop brief marker.');
const renderedWorkshop = workshop.replace('<!-- workshop-brief -->', () => escape(compiledBrief));
await writeFile(resolve(out, 'agent-prompt.md'), compiledBrief);
for (const [route, page] of pages) {
  await mkdir(resolve(out,route), {recursive:true});
  await writeFile(resolve(out, route, 'index.html'), shell({...page, route: route ? `/${route}/` : '/'}));
}
await writeEcosystemArtifacts(out, catalogJson, ecosystemDetailMarkdown);
await writeFile(resolve(out, 'ecosystem/recipes/recipes.md'), recipeMarkdown);
// Publish the localized feature directly without adding it to the English catalogs.
const chineseBenchmarkDirectory = resolve(out, chineseBenchmarkPath.slice(1));
await mkdir(chineseBenchmarkDirectory, { recursive: true });
await writeFile(resolve(chineseBenchmarkDirectory, 'index.html'), renderChineseBenchmarkPage({
  stylesheets: ['site', 'night', 'news'].map(name => stylesheetUrls[name]), siteRevision
}));
await mkdir(resolve(out,'reference'), {recursive:true});
await cp(resolve(root,'content/provenance.json'),resolve(out,'reference/provenance.json'));
await writeFile(resolve(out,'adoption-review.md'), `# Build a first feature with Marionette v5\n\nMarionette gives applications explicit ownership, incremental HTML templates and coordinated feature lifetimes. Use /why/ for the working arrangement and the questions below to connect those patterns to your application.\n\nStart new applications with @mnjs/html. Views own interactions, Regions manage changing panels, CollectionViews own rows, and Applications coordinate startup and shutdown. /docs/agent-start/ routes implementation tasks; /reference/provenance.json identifies the browser runtime, and /docs/manifest.json identifies the documentation archive. Use installed package docs for exact API contracts.\n\n${adoptionQuestions.map(({question,answer}) => `## ${question}\n\n${answer}`).join('\n\n')}\n\n## Plan the first feature\n\n${adoptionPrompt.replace('[page URL]', '/why/').replace('[review brief URL]', '/adoption-review.md')}\n`);
await writeFile(resolve(out,'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`);
// Cloudflare's HTML processing rewrites these pages and drops their ETag, leaving
// crawlers no validator and no way to notice a release. /docs/* and /errors/* opt
// out in site/_headers already; these are the remaining published pages.
// Ecosystem detail HTML and its legacy guide index use one single-segment rule in site/_headers.
const revalidated = [...pages.filter(([route, page]) => !page.ecosystemDetail && route !== 'ecosystem/recipes'), [chineseBenchmarkPath.slice(1, -1)]].map(([route]) => `/${route}${route ? '/' : ''}\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n`).join('\n');
await writeFile(resolve(out,'_headers'), 'https://v5.marionettejs.com/*\n  X-Robots-Tag: noindex, follow\n\nhttps://marionette-v5.pages.dev/*\n  X-Robots-Tag: noindex, follow\n\n' + await readFile(resolve(root, 'site/_headers'), 'utf8') + '\n' + revalidated);
await writeFile(resolve(out,'404.html'),shell({title:'Page not found — Marionette',description:'Return to Marionette.',noindex:true,active:'',body:'<section class="article-heading"><p class="eyebrow">404 / A MISSING PIECE</p><h1>This one has no home.</h1><p>That page is not here.</p><a class="button" href="/">Back to Marionette ↗</a></section>'}));
const docsCount = await buildLibraryDocs({ directory: resolve(root, 'content/library-docs'), out, shell });
const docsManifest = JSON.parse(await readFile(resolve(out, 'docs/manifest.json'), 'utf8'));
const diagnostics = JSON.parse(await readFile(resolve(out, 'docs/diagnostics.json'), 'utf8'));
const sitemapRoutes = ['/news/', ...newsPosts.map(post => post.path), ...caseStudyRoutes, '/privacy/', '/', '/why/', '/thanks/', '/demos/', '/ecosystem/', ...ecosystemDetailRoutes, promptDesk.route, '/errors/', '/docs/agent-start/', '/docs/coverage/', '/docs/mcp/', ...diagnostics.diagnostics.map(entry => entry.docsAnchor), ...[...docsManifest.pages, ...supplementalManifest.pages].map(page => `/${page.route}/`)];
// Modification dates are optional. Do not report the latest repository commit as
// a content update for every page; only emit explicitly recorded page changes.
const pageMetadata = new Map(pages.map(([route, page]) => [route ? `/${route}/` : '/', page]));
await writeFile(resolve(out, 'sitemap.xml'), sitemapMetadata(sitemapRoutes.map(route => ({ ...pageMetadata.get(route), route }))));
console.log(`Built ${docsCount + pages.length} pages, static documentation search, and live Marionette examples.`);
