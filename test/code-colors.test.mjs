import assert from 'node:assert/strict';
import test from 'node:test';
import { Renderer, Marked } from 'marked';
import { javascriptParts, colorMarkup } from '../site/assets/code-colors.js';
import { renderColoredCode } from '../scripts/code-colors.mjs';
import { headingSource, listSource, ideaSource, sentenceEventsSource, startupSource, interactionSource } from '../site/assets/hero-code.js';
import { openingHeroRig } from '../content/hero-code.mjs';
import { readSnapshot, readSupplementalPages, renderMarkdown } from '../scripts/library-docs.mjs';
import { publication, publishedTitles } from '../scripts/published-docs.mjs';
import { readingNavigation, syncedSupplementalPages } from '../scripts/reading-navigation.mjs';

const decode = html => html.replace(/&(?:amp|lt|gt|quot|#39);/g, entity =>
  ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[entity]);
const plain = markup => decode(markup.replace(/<span class="syntax-[a-z]+">|<\/span>/g, ''));
const blocks = html => [...html.matchAll(/<pre><code(?: class="language-([^"]*)")?>([\s\S]*?)<\/code><\/pre>/g)].map(([,language,markup]) => ({ language, markup }));
const snippets = html => blocks(html).map(({ markup }) => plain(markup));

test('homepage teaching fragments are not parsed as complete programs and lose no source text', () => {
  const frames = [headingSource(), startupSource(), listSource(), ideaSource(), sentenceEventsSource(), interactionSource('panel'), interactionSource('list')];
  for (const { before, methods, after } of frames) {
    for (const text of [before, ...methods.flatMap(({ label, lines }) => [label, ...lines]), after]) {
      const parts = javascriptParts(text);
      assert.equal(parts.map(part => part.text).join(''), text);
      assert.equal(plain(colorMarkup(parts)), text);
    }
  }
  const markup = openingHeroRig();
  assert.match(markup, /syntax-keyword">const<\/span>/);
  assert.match(markup, /syntax-string">`&lt;h1&gt;/);
  assert.match(markup, /data-focus="true"/);
  assert.match(markup, /syntax-comment">\/\/ A View renders its state/);
});

test('the lexical fallback colors complete numeric literals in incomplete code fragments', () => {
  const literals = ['0x2a', '0XFFn', '0b101', '0B1_0n', '0o755', '0O7n', '1_000', '123n', '.5', '1.', '1.e2', '1e-3', '1_000.25_5e+2', '42'];
  for (const literal of literals) {
    const source = `const value = ${literal};`;
    const parts = javascriptParts(source);
    assert.deepEqual(parts.filter(part => part.type === 'number').map(part => part.text), [literal], source);
    assert.equal(parts.map(part => part.text).join(''), source);
    assert.equal(plain(colorMarkup(parts)), source);
  }
  assert.equal(javascriptParts('const value1 = "0x2a"; // .5').some(part => part.type === 'number'), false);
});

test('colored source is escaped; unsupported or escaped blocks still use the stock renderer', () => {
  const renderer = new Renderer();
  renderer.code = renderColoredCode;
  const marked = new Marked({ renderer });
  const source = 'const name = "</code><script>test</script>"; // comment & copy\n';
  const fence = '```js\n' + source + '```';
  const markup = marked.parse(fence);
  assert.deepEqual(snippets(markup), [source]);
  assert.doesNotMatch(markup, /<script>/);
  assert.match(markup, /syntax-keyword/);
  assert.match(markup, /syntax-string/);
  assert.match(markup, /syntax-comment/);
  for (const lang of ['diff', 'text', 'md', 'xml"onmouseover="x']) {
    const token = { lang, text: 'x < y', escaped: false };
    assert.equal(renderColoredCode(token), new Renderer().code(token));
  }
  const escaped = { lang: 'js', text: 'x &lt; y', escaped: true };
  assert.equal(renderColoredCode(escaped), new Renderer().code(escaped));
});

test('all supported code blocks in the actual published reading corpus preserve original text', async () => {
  const directory = new URL('../content/library-docs/', import.meta.url).pathname;
  const { manifest, pages: archive } = await readSnapshot(directory);
  const supplemental = await readSupplementalPages(new URL('../content/supplemental-docs/', import.meta.url).pathname, archive, syncedSupplementalPages(publication));
  const sourcePages = [...archive, ...supplemental];
  const pages = publishedTitles(readingNavigation(sourcePages, publication), sourcePages);
  const supported = new Set(['js', 'javascript', 'mjs', 'ts', 'typescript', 'sh', 'bash', 'shell', 'html', 'json']);
  const counts = new Map();
  for (const page of pages) {
    const stock = renderMarkdown(page, pages, manifest);
    const highlighted = renderMarkdown(page, pages, manifest, renderColoredCode);
    assert.deepEqual(snippets(highlighted.html), snippets(stock.html), page.source);
    assert.deepEqual(highlighted.headings, stock.headings, page.source);
    const originalBlocks = blocks(stock.html);
    const highlightedBlocks = blocks(highlighted.html);
    assert.deepEqual(highlightedBlocks.map(block => block.language), originalBlocks.map(block => block.language), page.source);
    for (const [index, block] of highlightedBlocks.entries()) {
      const { language, markup } = block;
      const expected = supported.has(language);
      assert.equal(markup.includes('<span class="syntax-'), expected, `${page.source}: block ${index + 1} (${language})`);
      counts.set(language, (counts.get(language) || 0) + 1);
    }
  }
  for (const language of ['js', 'ts', 'sh', 'html', 'json']) assert.ok(counts.has(language), `Missing corpus example: ${language}`);
  console.log('Reading-corpus code blocks unchanged and classified:', Object.fromEntries(counts));
});
