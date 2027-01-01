import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { categories, newsItems, featuredNewsPath, selectNewsLayout, sortNewsItems, renderDialogue, storeStory } from '../content/news.mjs';

test('an older editorial feature stays selected while the remaining feed stays chronological', () => {
  const entries = [
    { path: '/middle/', date: '2026-10-06' },
    { path: '/old-feature/', date: '2025-01-01' },
    { path: '/new/', date: '2026-10-10' },
    { path: '/undated/', date: null }
  ];
  const original = structuredClone(entries);
  const layout = selectNewsLayout(entries, '/old-feature/');
  assert.equal(layout.featured.path, '/old-feature/');
  assert.deepEqual(layout.chronological.map(entry => entry.path), ['/new/', '/middle/', '/undated/']);
  assert.deepEqual(sortNewsItems(entries).map(entry => entry.path), ['/new/', '/middle/', '/old-feature/', '/undated/']);
  assert.deepEqual(entries, original);
  assert.equal(selectNewsLayout(entries, '/missing/').featured, undefined);
  assert.equal(featuredNewsPath, '/news/marionette-at-15/');
});

test('the requested taxonomy supports research case studies and a dated Story article', () => {
  assert.deepEqual(categories, ['Release', 'Case Study', 'Research', 'Story']);
  for (const slug of ['realworld', 'vikunja']) {
    assert.deepEqual(newsItems.find(entry => entry.path === `/case-studies/${slug}/`).categories, ['Case Study', 'Research']);
  }
  assert.deepEqual(newsItems.find(entry => entry.path === '/case-studies/roundingwell/').categories, ['Case Study']);
  assert.deepEqual(storeStory.categories, ['Story']);
  assert.equal(storeStory.date, '2026-09-08');
  assert.equal(storeStory.dateSource, 'https://x.com/marionettejs/status/2097394994114101568');
  assert.equal(storeStory.dateStatus, 'verified');
});

test('speaker labels appear initially and on transitions, including across questions', () => {
  const html = renderDialogue([
    { speaker: 'dot', text: 'First question?', question: true },
    { speaker: 'Paul', text: 'First paragraph.' },
    { speaker: 'Paul', text: 'Second paragraph.' },
    { speaker: 'dot', text: 'Response.' },
    { speaker: 'dot', text: 'Next question?', question: true },
    { speaker: 'Paul', text: 'Next answer.' }
  ]);
  assert.deepEqual([...html.matchAll(/class="news-speaker">([^<]+)/g)].map(match => match[1]), ['dot', 'Paul', 'dot', 'Paul']);
  assert.ok(html.includes('<div class="news-answer"><p>Second paragraph.</p></div>'));
  assert.ok(html.includes('<section id="conversation-2"><h2>Next question?</h2>'));
});

test('the built articles preserve approved prose, dates and normal publication metadata', async () => {
  const article = await readFile(new URL('../dist/news/introducing-marionette-5/index.html', import.meta.url), 'utf8');
  assert.ok(article.includes('Well, I noticed agents were doing more and more of my coding, and I started wondering whether I should abandon Marionette and move to one of the major frameworks.'));
  assert.ok(!article.includes('I don’t know much about Svelte'));
  const story = await readFile(new URL('../dist/news/wear-your-very-specific-opinions/index.html', import.meta.url), 'utf8');
  assert.ok(story.includes('<time datetime="2026-09-08">September 8, 2026</time>'));
  assert.ok(!story.includes('Publication date pending'));
  assert.ok(story.includes('<meta name="robots" content="index, follow">'));
  assert.ok(story.includes('property="article:published_time" content="2026-09-08"'));
  for (const url of ['https://store.marionettejs.com/', 'https://github.com/sponsors/paulfalgout', 'https://marionettejs.com/thanks/']) assert.ok(story.includes(`href="${url}"`));
  const sitemap = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  assert.ok(sitemap.includes(storeStory.path));
  assert.ok(!article.includes('Draft for review'));
  assert.ok(!story.includes('Draft for review'));
});


test('explicit turn links survive prose changes and escape labels', () => {
  const turn = { speaker: 'Paul', text: 'A revised opening.', links: [{ href: '/case-studies/realworld/#comparison', label: 'Read <measurements>' }] };
  assert.ok(renderDialogue([turn]).includes('href="/case-studies/realworld/#comparison">Read &lt;measurements&gt;</a>'));
  assert.throws(() => renderDialogue([{ ...turn, links: [{ href: 'javascript:alert(1)', label: 'Unsafe' }] }]), /local path or HTTPS/);
});

test('story titles, image descriptions and metadata are escaped in visible HTML', async () => {
  const { storyPage } = await import('../content/news/store-story.mjs');
  const page = storyPage({ ...storeStory, title: 'Title <em>text</em>', image: { ...storeStory.image, alt: 'alt" data-injected="yes' } });
  assert.ok(page.body.includes('<h1>Title &lt;em&gt;text&lt;/em&gt;</h1>'));
  assert.ok(page.body.includes('alt="alt&quot; data-injected=&quot;yes"'));
  assert.ok(!page.body.includes('alt="alt" data-injected="yes"'));
});

test('the anniversary shares a static image of the lit cake', async () => {
  const articleUrl = new URL('../dist/news/marionette-at-15/index.html', import.meta.url);
  const article = await readFile(articleUrl, 'utf8');
  const imagePath = '/assets/news/anniversary/cake-social.jpg';
  const imageUrl = 'https://marionettejs.com' + imagePath;
  assert.ok(article.includes(`property="og:image" content="${imageUrl}"`));
  assert.ok(article.includes(`name="twitter:image" content="${imageUrl}"`));
  assert.ok(article.includes('property="og:image:width" content="1200"'));
  assert.ok(article.includes('property="og:image:height" content="630"'));
  const image = await readFile(new URL('../..' + imagePath, articleUrl));
  assert.equal(image.readUInt16BE(0), 0xffd8);
});

test('the anniversary leads the feed while both benchmark articles stay published', async () => {
  const feed = await readFile(new URL('../dist/news/index.html', import.meta.url), 'utf8');
  assert.match(feed, /class="news-card news-feature"[^>]*data-news-path="\/news\/marionette-at-15\//);
  const featured = feed.match(/<article class="news-card news-feature"[\s\S]*?<\/article>/)?.[0] ?? '';
  assert.ok(featured.includes('src="/assets/news/anniversary/cake-social.jpg" width="1200" height="630"'));
  assert.match(feed, /class="news-card"[^>]*data-news-path="\/news\/react-show-your-work\//);
  assert.match(feed, /class="news-card"[^>]*data-news-path="\/news\/ai-cost-of-marionette\//);
  const article = await readFile(new URL('../dist/news/react-show-your-work/index.html', import.meta.url), 'utf8');
  assert.match(article, /<h1>React Should Have to Compete<\/h1>/);
  assert.match(article, /<img src="\/assets\/news\/react-show-your-work\/hero\.webp" width="1672" height="941"/);
  assert.match(article, /<img src="\/assets\/news\/react-show-your-work\/chrome158-keyed-results\.jpg" width="883" height="1356"/);
  assert.match(article, /<figcaption>Speed · <a href="https:\/\/krausest\.github\.io\/js-framework-benchmark\/2026\/chrome158\.html">/);
  assert.deepEqual(
    [...article.matchAll(/aria-label="([^"]+ comparison)" tabindex="0"><table>/g)].map(match => match[1]),
    ['Speed comparison', 'Memory comparison', 'Code shipped comparison']
  );
  assert.match(feed, /src="\/assets\/news\/react-show-your-work\/hero\.webp"/);
  assert.match(article, /property="og:image" content="https:\/\/marionettejs\.com\/assets\/news\/react-show-your-work\/hero\.png"/);
  assert.match(article, /<a href="\/news\/ai-cost-of-marionette\/">We ran his task with Codex<\/a>/);
  assert.equal((article.match(/class="news-benchmark-crop"/g) || []).length, 3);
  assert.equal((article.match(/<th(?: [^>]*)?>Marionette<\/th>/g) || []).length, 3);
  assert.equal((article.match(/<th(?: [^>]*)?>Marionette with Backbone<\/th>/g) || []).length, 3);
  const related = article.match(/<footer class="news-related"[^>]*>.*?<\/footer>/s)?.[0] ?? '';
  assert.match(related, /href="\/news\/ai-cost-of-marionette\/"/);
  assert.match(related, /src="\/assets\/news\/ai-cost\/hero\.png"/);
  assert.match(related, />The AI Cost of Marionette<\/h2>/);
  assert.match(article, /property="og:type" content="article"/);
});

test('the Backbone AI story is a registered, dated Story article', async () => {
  const { irreconcilableDiffs } = await import('../content/news/irreconcilable-diffs/index.mjs');
  assert.ok(newsItems.includes(irreconcilableDiffs));
  assert.deepEqual(irreconcilableDiffs.categories, ['Story']);
  const article = await readFile(new URL('../dist/news/irreconcilable-diffs/index.html', import.meta.url), 'utf8');
  assert.match(article, /<h1>Irreconcilable Diffs<span>\.<\/span><\/h1>/);
  assert.match(article, /<time datetime="2026-11-29">November 29, 2026<\/time>/);
  assert.match(article, /href="https:\/\/github\.com\/jashkenas\/backbone\/pull\/4311"/);
  const policy = 'https://github.com/jashkenas/backbone/blob/94260d91dcf4050360f055506271b61f7b24e5e3/CONTRIBUTING.md';
  assert.ok(article.includes(`href="${policy}">Backbone, CONTRIBUTING.md</a>`));
  assert.ok(article.includes(`href="${policy}">CONTRIBUTING file</a>`));
  assert.match(article, /property="og:type" content="article"/);
  const feed = await readFile(new URL('../dist/news/index.html', import.meta.url), 'utf8');
  assert.match(feed, /data-news-path="\/news\/irreconcilable-diffs\/"/);
});

test('the FormKit launch is discoverable and links to the published package, guide, and benchmark notes', async () => {
  const article = await readFile(new URL('../dist/news/introducing-formkit/index.html', import.meta.url), 'utf8');
  const feed = await readFile(new URL('../dist/news/index.html', import.meta.url), 'utf8');
  const notes = await readFile(new URL('../dist/assets/news/introducing-formkit/benchmark-notes.md', import.meta.url), 'utf8');
  assert.match(feed, /data-news-path="\/news\/introducing-formkit\/" data-categories="Release"/);
  assert.match(article, /<h1>Introducing @mnjs\/formkit<\/h1>/);
  assert.match(article, /href="https:\/\/www\.npmjs\.com\/package\/@mnjs\/formkit\/v\/0\.2\.0"/);
  assert.match(article, /href="https:\/\/github\.com\/marionettejs\/marionette\/blob\/[0-9a-f]{40}\/packages\/formkit\/guide\.md"/);
  assert.match(article, /href="\/assets\/news\/introducing-formkit\/benchmark-notes\.md"/);
  assert.match(article, /attributes: \{ novalidate:/);
  assert.match(article, /alt="FormKit for Marionette, now on npm\./);
  assert.match(article, /<code>@mnjs\/formkit 0\.1\.0<\/code>/);
  assert.match(article, /<th scope="row">Kitchen Sink<\/th><td>572\.6 → 486\.6<\/td><td>32\.81 → 20\.43<\/td>/);
  assert.match(article, /property="og:image" content="https:\/\/marionettejs\.com\/assets\/news\/introducing-formkit\/hero\.png"/);
  assert.match(notes, /40 paired latency runs and 40 separate paired heap runs/);
});

test('the 5.3 release story links the skill command to the existing skills and ships with the starter instructions', async () => {
  const path = '/news/marionette-5-3/';
  const post = newsItems.find(item => item.path === path);
  assert.equal(post.title, 'The frontend framework for coding agents');
  const article = await readFile(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
  const commands = [...article.matchAll(/<code class="language-sh">([^<]+)<\/code>/g)].map(match => match[1].trim());
  assert.deepEqual(commands, ['npx marionette@latest skill', 'npx marionette@latest create my-app\ncd my-app\nnpm install\nnpm run check']);
  assert.match(article, /Marionette 5\.0 introduced skills for coding agents\.[\s\S]*npx marionette@latest skill/);
  assert.ok(article.includes(`src="${post.image.src}"`));
});

test('the ecosystem article publishes the approved illustrated source and News entry', async () => {
  const path = 'news/the-ecosystem-was-already-there';
  const article = await readFile(new URL('../dist/' + path + '/index.html', import.meta.url), 'utf8');
  const index = await readFile(new URL('../dist/news/index.html', import.meta.url), 'utf8');
  assert.ok(article.includes('100+ libraries and tools across 13 categories'));
  assert.ok(index.includes('href="/' + path + '/"'));
  assert.ok(article.includes('<meta name="robots" content="index, follow">'));
  assert.ok(!article.includes('Draft for review'));
  const assetPath = 'news/ecosystem-was-already-there';
  for (const asset of ['spot-discovery.webp', 'spot-history.webp', 'spot-toolbox.webp']) {
    assert.ok(article.includes('/assets/' + assetPath + '/' + asset));
    assert.deepEqual(await readFile(new URL('../dist/assets/' + assetPath + '/' + asset, import.meta.url)), await readFile(new URL('../site/assets/' + assetPath + '/' + asset, import.meta.url)));
  }
});
